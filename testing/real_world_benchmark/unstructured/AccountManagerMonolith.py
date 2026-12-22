import sqlite3
import requests


class AccountManagerMonolith:
    def __init__(self) -> None:
        self.name = ""
        self.balance = 0.0

    def create_account(self, name: str) -> None:
        self.name = name

    def calculate_interest(self) -> None:
        self.balance = self.balance - (self.balance * 0.13)

    def save_to_database(self) -> None:
        conn = sqlite3.connect("accounts.db")
        conn.execute("INSERT INTO accounts VALUES (1, 'x')")

    def send_welcome_email(self) -> None:
        requests.post("https://mail.local/send", json={"name": self.name})

    def render_receipt(self) -> None:
        print(f"Account: {self.name}, balance={self.balance}")

    def sync_analytics(self) -> None:
        print("analytics synced")
