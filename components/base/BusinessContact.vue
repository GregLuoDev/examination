<template>
  <v-theme-provider :dark="dark">
    <div>
      <base-info-card :title="title" color="primary">
        <slot />
      </base-info-card>

      <template v-for="({ icon, text, title: t }, i) in business">
        <base-avatar-card
          :key="i"
          :icon="icon"
          :outlined="false"
          :title="!dense ? t : undefined"
          color="transparent"
          horizontal
          space="0"
        >
          <!-- Do not use v-html for user -->
          <!-- provided values -->
          <div v-html="text" />
        </base-avatar-card>

        <v-divider
          v-if="i + 1 !== business.length"
          :key="`divider-${i}`"
          class="my-2"
        />
      </template>

      <v-img
        :src="require('@/assets/icon/TopLearning-icon.png')"
        width="100"
        :aspect-ratio="1"
      ></v-img>
    </div>
  </v-theme-provider>
</template>

<script>
export default {
  name: "BaseBusinessContact",

  props: {
    dark: Boolean,
    dense: Boolean,
    title: String,
  },

  data: () => ({
    business: [
      {
        icon: "mdi-whatsapp",
        title: "WeChat",
        text: "WeChat: TopLearn",
      },
      {
        icon: "mdi-email",
        title: "Email",
        text: "TopLearning@outlook.com.au",
      },
      // {
      //   icon: "mdi-cellphone",
      //   title: "Phone",
      //   text: "0406 518 207",
      // },
    ],
  }),
};
</script>
