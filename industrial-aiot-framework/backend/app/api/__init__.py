"""Routers added for the wastewater dashboard (the original auth/users routes stay in app.routes)."""

from . import account, alerts, system, tanks, users

routers = [account.router, alerts.router, tanks.router, users.router, system.router]
