from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "email", "username", "full_name", "password", "target_bcs")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data, role=User.Role.STUDENT)
        user.set_password(password)
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.BooleanField(source="is_platform_admin", read_only=True)

    class Meta:
        model = User
        fields = ("id", "email", "username", "full_name", "role", "is_admin", "target_bcs", "bio", "created_at")
        read_only_fields = ("id", "email", "role", "is_admin", "created_at")
