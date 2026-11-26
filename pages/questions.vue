<template>
  <div>
    <QuestionsTable />
  </div>
</template>
<script>
export default {
  components: {
    QuestionsTable: () => import("@/components/Question/QuestionsTable"),
  },
};
</script>
