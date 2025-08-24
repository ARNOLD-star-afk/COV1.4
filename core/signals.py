from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from .models import Board, Task

User = get_user_model()

@receiver(post_save, sender=User)
def create_default_boards_for_user(sender, instance: User, created: bool, **kwargs):
    if not created:
        return

    personal = Board.objects.create(owner=instance, title="Personal")
    work = Board.objects.create(owner=instance, title="Work")
    learning = Board.objects.create(owner=instance, title="Learning")

    Task.objects.bulk_create([
        Task(board=personal, title="Buy groceries", status=Task.Status.TODO, priority=2),
        Task(board=personal, title="Call mom", status=Task.Status.DOING, priority=3),
        Task(board=personal, title="Gym session", status=Task.Status.DONE, priority=2),

        Task(board=work, title="Review pull requests", status=Task.Status.TODO, priority=1),
        Task(board=work, title="Write spec for feature X", status=Task.Status.DOING, priority=1),

        Task(board=learning, title="Finish Django tutorial", status=Task.Status.TODO, priority=2),
        Task(board=learning, title="Read about signals", status=Task.Status.DONE, priority=3),
    ])
