from ..utils.logger import audit_log


def process_mock_payment(user_id: int, amount: int) -> dict:
    # always succeeds in this mock
    audit_log("payment_mock.process", user_id=user_id, amount=amount)
    return {"status": "ok", "amount": amount}
