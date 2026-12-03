from django.urls import path

from chatbot import views

urlpatterns = [
    path("chatbot/", views.chat_api, name="chatbot_api"),
]
