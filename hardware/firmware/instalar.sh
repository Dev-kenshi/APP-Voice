#!/bin/sh
set -eu
cd "$(dirname "$0")"
apt-get update
apt-get install -y python3-gpiozero python3-lgpio alsa-utils
install -m 755 gravador.py /usr/local/bin/vozilha.py
install -m 644 protocolo.py /usr/local/bin/protocolo.py
install -d -m 700 /var/lib/vozilha
if [ ! -f /etc/default/vozilha ]; then echo 'MIC=plughw:1,0' >/etc/default/vozilha; fi
cat >/etc/systemd/system/vozilha.service <<'UNIT'
[Unit]
Description=Vozilha Clip
After=sound.target
[Service]
EnvironmentFile=/etc/default/vozilha
ExecStart=/usr/bin/python3 /usr/local/bin/vozilha.py
Restart=on-failure
RestartSec=5
UMask=0077
TimeoutStopSec=15
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable vozilha
systemctl restart vozilha
