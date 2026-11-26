import { ref } from "@vue/composition-api";
export default function usePromise(fn) {
  // fn is the actual API call
  const results = ref(null);
  const loading = ref(false);
  const error = ref(null);
  const loadData = async (...args) => {
    // Args is where we send in searchInput
    loading.value = true;
    error.value = null;
    results.value = null;
    try {
      //results.value = await fn(...args); // Passing through the SearchInput

      const response = await fn(...args);
      results.value = await response.json();
    } catch (err) {
      error.value = err;
    } finally {
      loading.value = false;
    }
  };
  return { results, loading, error, loadData };
}
