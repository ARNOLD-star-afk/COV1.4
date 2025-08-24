from typing import Any, Dict
from django.contrib import messages
from django.http import HttpRequest, HttpResponse
from django.shortcuts import render, redirect
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
# core/views.py
from .forms import BoardForm, TaskForm


from .forms import RegisterForm
from .models import Board


def landing(request: HttpRequest) -> HttpResponse:
    """
    Public landing page for guests.
    If the user is already authenticated, redirect to the app home.
    """
    if request.user.is_authenticated:
        return redirect('home')
    # Template path: templates/guest/landing.html
    return render(request, 'guest/landing.html')


def guest_demo(request: HttpRequest) -> HttpResponse:
    """
    Public interactive demo (no auth). Uses localStorage on the client.
    Authenticated users may still open it, but you can redirect to 'home'
    instead if you prefer.
    """
    # Example seed data (optional; your JS can ignore it and use localStorage)
    seed = [
        {"id": 1, "text": "Review pull requests", "col": "today", "priority": "High", "done": False},
        {"id": 2, "text": "Refactor auth service", "col": "upcoming", "priority": "Low", "done": False},
        {"id": 3, "text": "Prepare demo slides", "col": "upcoming", "priority": "Medium", "done": False},
        {"id": 4, "text": "Fix logout 405", "col": "done", "priority": "Done", "done": True},
    ]
    # Template path: templates/guest/demo.html
    return render(request, 'guest/demo.html', {"seed": seed})


# --- Алиас для обратной совместимости (важно для старых маршрутов/импортов) ---
def demo(request: HttpRequest) -> HttpResponse:
    return guest_demo(request)
# -----------------------------------------------------------------------------


@login_required
def home(request: HttpRequest) -> HttpResponse:
    """
    Authenticated application home (after login).
    """
    return render(request, 'home.html')


@require_http_methods(["GET", "POST"])
def register(request: HttpRequest) -> HttpResponse:
    """
    Sign up. We do NOT auto-login on success; redirect to login.
    """
    if request.user.is_authenticated:
        return redirect('home')

    form = RegisterForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Account created. You can now log in.")
        return redirect('login')

    return render(request, 'registration/register.html', {'form': form})


# ---------- Error pages ----------
def error_404(request: HttpRequest, exception) -> HttpResponse:
    ctx: Dict[str, Any] = {
        "code": 404,
        "title": "Page not found",
        "message": "The page you’re looking for doesn’t exist or has been moved."
    }
    return render(request, "errors/error.html", ctx, status=404)


def error_500(request: HttpRequest) -> HttpResponse:
    ctx = {
        "code": 500,
        "title": "Something went wrong",
        "message": "An unexpected error occurred on the server. Please try again later."
    }
    return render(request, "errors/error.html", ctx, status=500)


def error_403(request: HttpRequest, exception) -> HttpResponse:
    ctx = {
        "code": 403,
        "title": "Access denied",
        "message": "You don’t have permission to view this page."
    }
    return render(request, "errors/error.html", ctx, status=403)


def error_400(request: HttpRequest, exception) -> HttpResponse:
    ctx = {
        "code": 400,
        "title": "Bad request",
        "message": "The request could not be understood by the server."
    }
    return render(request, "errors/error.html", ctx, status=400)


# --- BOARDS ---

@login_required
def boards_list(request):
    if request.method == "POST":
        form = BoardForm(request.POST, request.FILES)
        if form.is_valid():
            board = form.save(commit=False)
            board.owner = request.user
            # Не давать дубликат по названию
            if Board.objects.filter(owner=request.user, title__iexact=board.title).exists():
                messages.warning(request, "You already have a board with this title.")
            else:
                board.save()
                messages.success(request, "Board created.")
            return redirect("boards_list")
        else:
            messages.error(request, "Please fix errors in the form.")
            return redirect("boards_list")

    boards = Board.objects.filter(owner=request.user).prefetch_related('tasks')
    form = BoardForm()
    return render(request, "boards/list.html", {"boards": boards, "form": form})


@login_required
def board_detail(request, board_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)
    tasks = board.tasks.all()
    return render(request, "boards/detail.html", {"board": board, "tasks": tasks})

@login_required
def rename_board(request, board_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)
    if request.method == "POST":
        title = (request.POST.get("title") or "").strip()
        if not title:
            messages.error(request, "Board title cannot be empty.")
        elif len(title) > 120:
            messages.error(request, "Board title is too long (max 120).")
        else:
            board.title = title
            board.save(update_fields=["title"])
            messages.success(request, "Board renamed.")
    return redirect("boards_list")


@login_required
def delete_board(request, board_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)
    if request.method == "POST":
        board.delete()
        messages.success(request, "Board deleted.")
    return redirect("boards_list")


# --- TASKS ---

@login_required
def board_detail(request, board_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)

    if request.method == "POST":
        # Создать новую задачу
        form = TaskForm(request.POST)
        if form.is_valid():
            task = form.save(commit=False)
            task.board = board
            task.save()
            messages.success(request, "Task created.")
            return redirect("board_detail", board_id=board.id)
        else:
            messages.error(request, "Please fix errors in the task form.")
            return redirect("board_detail", board_id=board.id)

    tasks = board.tasks.all()
    form = TaskForm()
    return render(request, "boards/detail.html", {"board": board, "tasks": tasks, "form": form})


@login_required
def update_task(request, board_id: int, task_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)
    task = get_object_or_404(Task, id=task_id, board=board)
    if request.method == "POST":
        form = TaskForm(request.POST, instance=task)
        if form.is_valid():
            form.save()
            messages.success(request, "Task updated.")
        else:
            messages.error(request, "Please fix errors.")
    return redirect("board_detail", board_id=board.id)


@login_required
def delete_task(request, board_id: int, task_id: int):
    board = get_object_or_404(Board, id=board_id, owner=request.user)
    task = get_object_or_404(Task, id=task_id, board=board)
    if request.method == "POST":
        task.delete()
        messages.success(request, "Task deleted.")
    return redirect("board_detail", board_id=board.id)