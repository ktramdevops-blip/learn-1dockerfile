# FROM almalinux:9
# RUN dnf install nginx -y
# RUN rm -rf/user/share/nginx/html/*  # default container removed here.
# COPY teaching-registration/ /user/share/nginx/html/
# CMD ["nginx", "-g", "daemon off;"]



FROM almalinux:9

RUN dnf install nginx -y

RUN rm -rf /usr/share/nginx/html/*

COPY teaching-registration/ /usr/share/nginx/html/

CMD ["nginx", "-g", "daemon off;"]
