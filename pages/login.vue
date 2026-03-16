<script setup lang="ts">
// Wraps the AuthForm component and handles session-based routing for the login page.

const { loggedIn } = useUserSession()

// Redirect authenticated users away from the login page immediately.
watch(loggedIn, (isLoggedIn) => {
  if (isLoggedIn) {
    navigateTo('/')
  }
}, { immediate: true })
</script>

<template>
  <div class="login-page-wrapper">

    <div class="login-header-container">
      <h2 class="login-page-title">
        Sign In to Your Account
      </h2>
    </div>

    <div class="login-form-container">
      <AuthForm />
    </div>

  </div>
</template>

<style scoped src="~/assets/css/components/login-page.css"></style>