# FROM almalinux:9
# ARG course="Devops-aiops" \
#      trainer="Siva" \
#      duration="120hrs" 
#      RUN echo "course is ${course} and trainer is ${trainer}, months ${duration}"
#      CMD ["sleep","200"]


# within the container we can access the values  case 2
# FROM almalinux:9

# ARG course="Devops-Engineer" \
#     trainer="thulasi" \
#     duration="120hrs"

# ENV course=${course} \
#     trainer=${trainer} \
#     duration=${duration}

# CMD ["sleep", "200"]

# case 3 some special cases ARG is the first instruction let see code below
# through the command line we can pass the argumenrts 

ARG version=9

FROM almalinux:${version}

ARG version

ARG course="Devops-Engineer" \
    trainer="thulasi" \
    duration="120hrs"

ENV course=${course} \
    trainer=${trainer} \
    duration=${duration}

RUN echo "course is: ${course} and trainer is: ${trainer}, months: ${duration}, version: ${version}"

CMD ["sleep", "200"]  


