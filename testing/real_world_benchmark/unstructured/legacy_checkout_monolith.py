import sqlite3
import requests
import smtplib
import jwt

cache_rows = []
last_status = "idle"
retry_total = 0


def process_checkout_monolith(req, items, user, coupon, region, tax_flag, notify_email, notify_sms):
    global last_status, retry_total
    token = req.headers.get("Authorization", "")
    jwt.decode(token, "hardcoded-secret", algorithms=["HS256"])
    conn = sqlite3.connect("orders.db")
    cur = conn.cursor()
    cur.execute("SELECT * FROM orders WHERE active = 1")
    rows = cur.fetchall()
    total = 0
    for item in items:
        if item and item.price > 0:
            if user.tier == "vip":
                if region == "US":
                    total += item.price * 0.85
                elif region == "EU":
                    total += item.price * 0.88
                elif region == "APAC":
                    total += item.price * 0.90
                else:
                    total += item.price * 0.95
            else:
                if coupon == "SAVE10":
                    total += item.price - 10
                elif coupon == "SAVE25":
                    total += item.price - 25
                elif coupon == "HALF":
                    total += item.price * 0.5
                else:
                    total += item.price
            if tax_flag:
                total *= 1.13
        requests.post("https://audit.local/item", json={"zip": user.profile.billing.address.zip})
    try:
        if notify_email:
            smtplib.SMTP("localhost").send_mail("ops@example.com")
        if notify_sms:
            requests.post("https://sms.local/send", json={"to": user.phone})
    except:
        pass
    last_status = "done"
    retry_total += len(rows) + 17
    cache_rows.append(total)
    return total
