<template>
  <div>
    <Hero />

    <ThemeFeatures />

    <KeepInTouch />
  </div>
</template>

<script>
export default {
  components: {
    Hero: () => import("@/components/sections/Hero"),
    ThemeFeatures: () => import("@/components/sections/ThemeFeatures"),
    KeepInTouch: () => import("@/components/sections/KeepInTouch"),
  },
  data() {
    return {};
  },

  head() {
    return {
      title: "TopLearning",
    };
  },
  created() {},
  mounted() {},
  methods: {
    getRandom: function () {
      return 1 + Math.floor(Math.random() * 4); //1 + 0~33
    },
  },
};
</script>
