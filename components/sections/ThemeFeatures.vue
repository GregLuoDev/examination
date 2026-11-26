<template>
  <base-section id="theme-features">
    <base-section-heading title="Benefits"> </base-section-heading>

    <v-container>
      <v-row>
        <v-col v-for="(feature, i) in features" :key="i" cols="12" md="6">
          <div
            v-intersect="{
              handler: (entries) => onIntersect(entries, i),
            }"
          >
            <transition name="slide-fade">
              <base-avatar-card
                v-if="isIntersecting[i]"
                v-bind="feature"
                align="left"
                horizontal
              >
              </base-avatar-card>
            </transition>
          </div>
        </v-col>
      </v-row>
    </v-container>
  </base-section>
</template>

<script>
export default {
  name: "SectionThemeFeatures",

  data: () => ({
    isIntersecting: [true, true, true, true, true, true],
    features: [
      {
        title: "Unlimited Redo",
        text: "You can redo your wrong questions unlimited times.",
        icon: "mdi-run",
        color: "primary",
        dark: true,
      },
      {
        title: "20 Quizzes",
        text: "More than 3000 questions in 20 quizzes.",
        icon: "mdi-gamepad",
        color: "primary",
        dark: true,
      },
      {
        title: "Trial Test Mode",
        text: "Truly simulate the real selective school test.",
        color: "primary",
        dark: true,
        icon: "mdi-clock-fast",
      },
      {
        title: "Solution & explanation",
        text: "Provide detailed solution and explanation.",
        icon: "mdi-android",
        color: "primary",
        dark: true,
      },

      {
        title: "Learning by Category",
        text: "Students can easily search and learn a specific category",
        icon: "mdi-view-dashboard",
        color: "primary",
        dark: true,
      },
      {
        title: "Asking question",
        text: "Anytime students can ask questions and we will reply ASAP.",
        icon: "mdi-whatsapp",
        color: "primary",
        dark: true,
      },
    ],
  }),

  methods: {
    onIntersect(entries, i) {
      if (entries[0].intersectionRatio > 0) {
        this.isIntersecting[i] = false;
        setTimeout(() => {
          this.isIntersecting[i] = true;
          this.isIntersecting = Object.assign({}, this.isIntersecting);
        }, 0);
      }
    },
  },
};
</script>
