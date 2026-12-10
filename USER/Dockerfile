# FROM almalinux:9
# RUN dnf install nginx -y
# CMD ["nginx", "-g", "daemon off;"]
#........the above code run the container on the root user get security issue 
# to avid that we have to add the adduser username(optional)

FROM almalinux:9
RUN denf install nginx -y
RUN useradd roboshop
USER roboshop
CMD ["sleep", "2000"]