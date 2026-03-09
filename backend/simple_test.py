import httpx
import asyncio

async def test():
    async with httpx.AsyncClient() as client:
        r = await client.get('http://localhost:8000/health')
        print(f'Status: {r.status_code}, Response: {r.text}')

asyncio.run(test())
