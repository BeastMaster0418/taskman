from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(
        max_length=254,
        error_messages={
            "blank": "メールアドレスを正しく入力してください",
            "invalid": "メールアドレスを正しく入力してください",
            "max_length": "メールアドレスを正しく入力してください",
            "required": "メールアドレスを正しく入力してください",
        },
    )
    password = serializers.CharField(
        min_length=8,
        max_length=128,
        trim_whitespace=False,
        error_messages={
            "blank": "パスワードを入力してください",
            "max_length": "パスワードを入力してください",
            "min_length": "パスワードを入力してください",
            "required": "パスワードを入力してください",
        },
    )


def serialize_user(user):
    return {
        "id": str(user.id),
        "email": user.email,
        "displayName": user.display_name,
    }
