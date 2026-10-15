from sqlalchemy.ext.asyncio import AsyncSession
from models import User
from repositories import user_repository

async def get_all_users(db: AsyncSession):
    return await user_repository.get_all_users(db)

async def create_user(user_data: dict, db: AsyncSession):
    return await user_repository.create_user(user_data, db)