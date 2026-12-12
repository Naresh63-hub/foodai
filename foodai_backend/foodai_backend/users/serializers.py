from django.core.validators import MaxValueValidator, MinValueValidator
from rest_framework import serializers

from foodai_backend.users.models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(
        max_length=120,
        required=False,
        allow_blank=True,
        default='',
    )
    age = serializers.IntegerField(
        required=False,
        allow_null=True,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(120),
        ],
    )
    body_weight_kg = serializers.FloatField(
        required=False,
        allow_null=True,
        validators=[
            MinValueValidator(1),
            MaxValueValidator(500),
        ],
    )
    height_cm = serializers.FloatField(
        required=False,
        allow_null=True,
        validators=[
            MinValueValidator(30),
            MaxValueValidator(300),
        ],
    )
    gender = serializers.CharField(
        max_length=20,
        required=False,
        allow_blank=True,
        default='',
    )
    activity_level = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True,
        default='',
    )
    dietary_preference = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True,
        default='',
    )
    health_goal = serializers.CharField(
        max_length=40,
        required=False,
        allow_blank=True,
        default='',
    )
    goal_pace = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True,
        default='',
    )
    target_weight_kg = serializers.FloatField(
        required=False,
        allow_null=True,
        validators=[
            MinValueValidator(1),
            MaxValueValidator(500),
        ],
    )
    daily_calorie_goal = serializers.IntegerField(
        required=False,
        allow_null=True,
        validators=[
            MinValueValidator(500),
            MaxValueValidator(10000),
        ],
    )
    eating_habit = serializers.CharField(
        max_length=40,
        required=False,
        allow_blank=True,
        default='',
    )
    daily_habits = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=list,
    )
    bmi_standard = serializers.CharField(
        max_length=20,
        required=False,
        allow_blank=True,
        default='who',
    )
    allergies_notes = serializers.CharField(
        max_length=1000,
        required=False,
        allow_blank=True,
        default='',
    )
    health_conditions = serializers.ListField(
        child=serializers.CharField(),
        required=False,
        default=list,
    )

    class Meta:
        model = UserProfile
        fields = (
            'full_name',
            'age',
            'body_weight_kg',
            'height_cm',
            'gender',
            'activity_level',
            'dietary_preference',
            'health_goal',
            'goal_pace',
            'target_weight_kg',
            'daily_calorie_goal',
            'eating_habit',
            'daily_habits',
            'bmi_standard',
            'allergies_notes',
            'health_conditions',
        )
