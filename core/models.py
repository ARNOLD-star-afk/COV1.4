from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Board(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='boards')
    title = models.CharField(max_length=120)
    image = models.ImageField(upload_to='boards/', blank=True, null=True)  # <--- NEW
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.owner})"

class Task(models.Model):
    class Status(models.TextChoices):
        TODO = 'todo', 'To Do'
        DOING = 'doing', 'In Progress'
        DONE = 'done', 'Done'

    board = models.ForeignKey(Board, on_delete=models.CASCADE, related_name='tasks')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.TODO)
    due_date = models.DateField(null=True, blank=True)
    priority = models.PositiveSmallIntegerField(default=2)  # 1=High,2=Med,3=Low
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['status', 'priority', '-created_at']

    def __str__(self):
        return f"{self.title} [{self.get_status_display()}]"
