from typing import List
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Response, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.auth.utils import authenticate_user, get_password_hash, set_tokens, verify_password
from app.dependencies.auth_dep import get_current_user, get_current_admin_user, check_refresh_token
from app.dependencies.dao_dep import get_session_with_commit, get_session_without_commit
from app.exceptions import UserAlreadyExistsException, IncorrectEmailOrPasswordException
from app.auth.dao import UsersDAO
from app.auth.schemas import (
    SUserRegister,
    SUserAuth,
    EmailModel,
    SUserAddDB,
    SUserInfo,
    SUserLoginResponse,
    SUserPasswordDBUpdate,
    SUserPasswordUpdate,
    SUserProfileUpdate,
    UserIdModel,
)

router = APIRouter()
AVATAR_DIR = Path("app/static/avatars")
ALLOWED_AVATAR_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


@router.post("/register/")
async def register_user(user_data: SUserRegister,
                        session: AsyncSession = Depends(get_session_with_commit)) -> dict:
    # Проверка существования пользователя
    user_dao = UsersDAO(session)

    existing_user = await user_dao.find_one_or_none(filters=EmailModel(email=user_data.email))
    if existing_user:
        raise UserAlreadyExistsException

    # Подготовка данных для добавления
    user_data_dict = user_data.model_dump()
    user_data_dict.pop('confirm_password', None)

    # Добавление пользователя
    await user_dao.add(values=SUserAddDB(**user_data_dict))

    return {'message': 'Вы успешно зарегистрированы!'}


@router.post("/login/")
async def auth_user(
        response: Response,
        user_data: SUserAuth,
        session: AsyncSession = Depends(get_session_without_commit)
) -> SUserLoginResponse:
    users_dao = UsersDAO(session)
    user = await users_dao.find_one_or_none(
        filters=EmailModel(email=user_data.email)
    )

    if not (user and await authenticate_user(user=user, password=user_data.password)):
        raise IncorrectEmailOrPasswordException
    set_tokens(response, user.id)
    return SUserLoginResponse(
        ok=True,
        message='Авторизация успешна!',
        user=SUserInfo.model_validate(user),
    )


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("user_access_token")
    response.delete_cookie("user_refresh_token")
    return {'message': 'Пользователь успешно вышел из системы'}


@router.get("/me/")
async def get_me(user_data: User = Depends(get_current_user)) -> SUserInfo:
    return SUserInfo.model_validate(user_data)


@router.patch("/me/profile/", response_model=SUserInfo)
async def update_my_profile(
        profile_data: SUserProfileUpdate,
        session: AsyncSession = Depends(get_session_with_commit),
        current_user: User = Depends(get_current_user)
) -> SUserInfo:
    await UsersDAO(session).update(
        filters=UserIdModel(id=current_user.id),
        values=profile_data,
    )
    updated_user = await UsersDAO(session).find_one_or_none_by_id(current_user.id)
    return SUserInfo.model_validate(updated_user)


@router.patch("/me/password/")
async def update_my_password(
        password_data: SUserPasswordUpdate,
        session: AsyncSession = Depends(get_session_with_commit),
        current_user: User = Depends(get_current_user)
) -> dict:
    if not verify_password(password_data.current_password, current_user.password):
        raise IncorrectEmailOrPasswordException

    await UsersDAO(session).update(
        filters=UserIdModel(id=current_user.id),
        values=SUserPasswordDBUpdate(password=get_password_hash(password_data.new_password)),
    )
    return {"message": "Пароль успешно обновлен"}


@router.post("/me/avatar/", response_model=SUserInfo)
async def upload_my_avatar(
        avatar: UploadFile = File(...),
        session: AsyncSession = Depends(get_session_with_commit),
        current_user: User = Depends(get_current_user)
) -> SUserInfo:
    file_extension = ALLOWED_AVATAR_TYPES.get(avatar.content_type or "")
    if not file_extension:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Можно загрузить только изображение JPG, PNG или WEBP",
        )

    file_name = f"user_{current_user.id}_{uuid4().hex}{file_extension}"
    file_path = AVATAR_DIR / file_name
    file_path.write_bytes(await avatar.read())

    avatar_url = f"/static/avatars/{file_name}"
    await UsersDAO(session).update(
        filters=UserIdModel(id=current_user.id),
        values=SUserProfileUpdate(avatar_url=avatar_url),
    )
    updated_user = await UsersDAO(session).find_one_or_none_by_id(current_user.id)
    return SUserInfo.model_validate(updated_user)


@router.get("/all_users/")
async def get_all_users(session: AsyncSession = Depends(get_session_with_commit),
                        user_data: User = Depends(get_current_admin_user)
                        ) -> List[SUserInfo]:
    return await UsersDAO(session).find_all()


@router.post("/refresh")
async def process_refresh_token(
        response: Response,
        user: User = Depends(check_refresh_token)
):
    set_tokens(response, user.id)
    return {"message": "Токены успешно обновлены"}
