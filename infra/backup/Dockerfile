FROM postgres:17-alpine
RUN apk add --no-cache tzdata restic
COPY backup.sh offsite.sh restore.sh entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/*.sh \
 && echo "30 3 * * * /usr/local/bin/backup.sh >> /proc/1/fd/1 2>&1" > /etc/crontabs/root
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
