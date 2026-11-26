<template>
  <section id="hero">
    <v-carousel cycle interval="7000" height="800" style="overflow-y: auto">
      <v-carousel-item v-for="item in items" :key="item.src">
        <v-img
          :src="item.src"
          height="800"
          gradient="to top right, rgba(5, 11, 31, 0.8), rgba(5, 11, 31, 0.5)"
        >
          <v-container class="fill-height px-4 py-12">
            <v-responsive
              class="d-flex align-center"
              height="100%"
              width="100%"
            >
              <!-- <v-sheet color="grey lighten-1" class="pa-5" elevation="6"> -->
              <base-heading
                :title="item.title"
                shadow="shadow"
                size="text-h2"
              />
              <base-divider
                color="primary"
                :width="item.title ? item.title.length * 30 : 0"
              />
              <base-body
                :my-class="
                  $vuetify.breakpoint.smAndDown
                    ? 'white--text  text-body-1 shadow'
                    : 'white--text  text-h4 shadow'
                "
              >
                <span v-html="item.text"></span>
              </base-body>

              <base-body
                :my-class="
                  $vuetify.breakpoint.smAndDown
                    ? 'white--text  text-body-1 shadow'
                    : 'white--text  text-h4 shadow'
                "
              >
                <span v-html="item.text2"></span>
              </base-body>
            </v-responsive>
          </v-container>
        </v-img>
      </v-carousel-item>
    </v-carousel>
  </section>
</template>

<script>
import { toRefs, reactive, computed, onMounted } from "@vue/composition-api";

export default {
  name: "SectionHero",

  provide: {
    theme: { isDark: true },
  },

  setup(props, { root }) {
    const news = require("@/assets/news.json");
    const data = reactive({
      items: news,
    });

    return {
      ...toRefs(data),
    };
  },

  ////<span style='color: red;'>

  /*
  data() {
    return {
      items: [
        {
          src: "./pic/1.jpg",
          title: "Simplicy",
          text:
            "We help managers save time and effort by providing a secure online web application where they can seamlessly manage their projects and tasks.",
        },
        {
          src: "./pic/2.jpg",
          title: "Customization",
          text:
            "We implement unique web application that 100% customized by you and perfectly suit for your business.",
        },
        {
          src: "./pic/3.jpg",
          title: "Automation",
          text:
            "Let the software think for you and automatically arrange rostering and schedule for you.",
        },
        {
          src: "./pic/4.jpg",
          title: "Manage Your Business from Anywhere and Anytime",
          text:
            "Access to real-time data at the touch of your fingertips on laptop, phone, and iPad.",
        },
        {
          src: "./pic/5.jpg",
          title: "Project / Client / HR Management",
          text:
            "Easily manage your projects, tasks, schedule, clients, employees, suppliers, and sub-contractors.",
        },
        {
          src: "./pic/6.jpg",
          title: "Real-time Notification, Monitoring and Feedback",
          text:
            "Avoid unwanted overdue or delay of your projects. Know where your employees are at all times with GPS tracking. Get instantly feedback from your clients",
        },
        {
          src: "./pic/7.jpg",
          title: "One-click Generation of Reports and Quotations",
          text:
            "Easily send emails and generate all kinds of reports and quotations.",
        },
      ],
    };
  },
  */
};
</script>
