# FROM almalinux:9
# ARG course="Devops-aiops" \
#      trainer="Siva" \
#      duration="120hrs" 
#      RUN echo "course is ${course} and trainer is ${trainer}, months ${duration}"
#      CMD ["sleep","200"]


# within the container we can access the values 
FROM almalinux:9

ARG course="Devops-Engineer" \
    trainer="thulasi" \
    duration="120hrs"

ENV course=${course} \
    trainer=${trainer} \
    duration=${duration}

CMD ["sleep", "200"]