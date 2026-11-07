from fastapi import APIRouter, HTTPException

from app.services.player_service import (
    search_players,
    search_countries,
    get_country_leaderboard,
    get_player,
    get_player_ratings,
    get_player_matches,
    get_leaderboard,
)

router = APIRouter(prefix="/players", tags=["players"])


@router.get("/search")
def search(q: str, limit: int = 20):
    return search_players(q=q, limit=limit)


@router.get("/leaderboard")
def leaderboard(
    sport: str = "overall",
    gender: str = "male",
    limit: int = 10000,
):
    return get_leaderboard(
        sport=sport,
        gender=gender,
        limit=limit,
    )


@router.get("/countries/search")
def country_search(q: str = "", limit: int = 20):
    return search_countries(q=q, limit=limit)


@router.get("/countries/{country_code}/leaderboard")
def country_leaderboard(
    country_code: str,
    sport: str = "overall",
    gender: str = "male",
    limit: int = 10000,
):
    return get_country_leaderboard(
        country_code=country_code,
        sport=sport,
        gender=gender,
        limit=limit,
    )


@router.get("/{player_key}/ratings")
def ratings(player_key: str):
    try:
        return get_player_ratings(player_key)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{player_key}/matches")
def matches(
    player_key: str,
    limit: int = 50,
    opponent_key: str | None = None,
):
    return get_player_matches(
        player_key,
        limit=limit,
        opponent_player_key=opponent_key,
    )


@router.get("/{player_key}")
def player(player_key: str):
    try:
        return get_player(player_key)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
