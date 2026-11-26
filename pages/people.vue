<template>
  <div>
    <PeopleTable />
  </div>
</template>
<script>
export default {
  components: {
    PeopleTable: () => import("@/components/People/PeopleTable"),
  },
};
</script>
