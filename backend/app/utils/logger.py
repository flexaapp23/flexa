import logging

logger = logging.getLogger("flexa")
handler = logging.StreamHandler()
formatter = logging.Formatter("%(asctime)s %(levelname)s [%(name)s] %(message)s")
handler.setFormatter(formatter)
logger.addHandler(handler)
logger.setLevel(logging.INFO)


def request_log(msg: str, **kwargs):
    logger.info(msg + " | " + " | ".join(f"{k}={v}" for k, v in kwargs.items()))


def error_log(msg: str, **kwargs):
    logger.error(msg + " | " + " | ".join(f"{k}={v}" for k, v in kwargs.items()))


def audit_log(msg: str, **kwargs):
    logger.info("AUDIT: " + msg + " | " + " | ".join(f"{k}={v}" for k, v in kwargs.items()))
