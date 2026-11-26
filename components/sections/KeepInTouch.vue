<template>
  <base-section
    v-if="user"
    id="info-alt"
    space="56"
    class="secondary"
    style="min-height: 450px"
  >
    <div
      v-intersect="{
        handler: onIntersect,
        options: {
          threshold: [0, 0.5, 1.0],
        },
      }"
    >
      <transition name="page">
        <v-container v-show="isIntersecting">
          <v-row justify="space-between">
            <!-- <v-col cols="12" md="5">
              <base-business-info :dark="true" title="KEEP IN TOUCH WITH US">
              </base-business-info>
            </v-col> -->

            <v-col cols="12" md="12">
              <base-contact-form :dark="true" title="SEND US YOUR MESSAGE" />
            </v-col>
          </v-row>
        </v-container>
      </transition>
    </div>
  </base-section>
</template>

<script>
import useIntersect from "@/composables/useIntersect";
import { toRefs, reactive, computed, onMounted } from "@vue/composition-api";

export default {
  setup(props, { root }) {
    const data = reactive({
      user: computed(() => root.$store.state.questions.user),
    });
    return { ...toRefs(data), ...useIntersect() };
  },
};
</script>
