"""Constants for Notify Later."""

DOMAIN = "notify_later"
STORAGE_KEY = f"{DOMAIN}.data"
STORAGE_VERSION = 1

PANEL_URL = "notify-later"
ACK_PANEL_URL = "notify-later-ack"
STATIC_URL = "/notify_later_static"

CONF_HISTORY_DAYS = "history_days"
DEFAULT_HISTORY_DAYS = 30
CONF_IOS_VOLUME = "ios_critical_volume"
DEFAULT_IOS_VOLUME = 1.0

TAG_PREFIX = "notify_later_"
SIGNAL_CHANGED = f"{DOMAIN}_changed"

MAX_DEVICES = 50
MAX_TITLE = 200
MAX_MESSAGE = 2000
MAX_DELAY_DAYS = 366
