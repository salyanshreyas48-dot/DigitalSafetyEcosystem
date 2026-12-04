"""Supabase authentication and user-profile service."""

from __future__ import annotations

import httpx


class SupabaseAuthenticationError(Exception):
    """Raised when a Supabase access token is invalid."""


class SupabaseProfileError(Exception):
    """Raised when the authenticated user's profile cannot be retrieved."""


class SupabaseService:
    def __init__(self, url: str | None, anon_key: str | None):
        self.url = (url or "").rstrip("/")
        self.anon_key = anon_key

    def get_authenticated_profile(self, access_token: str) -> dict:
        if not self.url or not self.anon_key:
            raise SupabaseProfileError(
                "Supabase backend configuration is missing."
            )

        headers = {
            "apikey": self.anon_key,
            "Authorization": f"Bearer {access_token}",
        }

        try:
            auth_response = httpx.get(
                f"{self.url}/auth/v1/user",
                headers=headers,
                timeout=10.0,
            )

            if auth_response.status_code in (401, 403):
                raise SupabaseAuthenticationError(
                    "The access token is invalid or expired."
                )

            auth_response.raise_for_status()
            user = auth_response.json()
            user_id = user.get("id")

            if not user_id:
                raise SupabaseAuthenticationError(
                    "Supabase did not return a valid user."
                )

            profile_response = httpx.get(
                f"{self.url}/rest/v1/profiles",
                headers=headers,
                params={
                    "id": f"eq.{user_id}",
                    "select": "age,category",
                },
                timeout=10.0,
            )
            profile_response.raise_for_status()

            profiles = profile_response.json()

            if not profiles:
                raise SupabaseProfileError(
                    "No profile was found for this account."
                )

            profile = profiles[0]
            category = profile.get("category")

            if category not in {
                "Student",
                "General User",
                "Senior Citizen",
            }:
                raise SupabaseProfileError(
                    "The account has an invalid learning category."
                )

            return {
                "user_id": user_id,
                "category": category,
            }

        except (SupabaseAuthenticationError, SupabaseProfileError):
            raise
        except httpx.HTTPError as exc:
            raise SupabaseProfileError(
                "Could not communicate with Supabase."
            ) from exc
        except (ValueError, KeyError, TypeError) as exc:
            raise SupabaseProfileError(
                "Supabase returned an invalid response."
            ) from exc
