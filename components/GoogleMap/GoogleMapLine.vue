<template>
  <div>{{ theLine }}</div>
</template>

<script>
import { LINE_PATH_CONFIG } from "./mapSettings";

export default {
  props: {
    google: {
      type: Object,
      required: true,
    },
    map: {
      type: Object,
      required: true,
    },
    path: {
      type: Array,
      required: true,
    },
  },

  data() {
    return {
      theLine: null,
    };
  },

  mounted() {
    new this.google.maps.Polyline({
      path: this.path,
      map: this.map,
      ...LINE_PATH_CONFIG,
    });
  },
};
</script>
