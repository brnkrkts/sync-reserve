<script setup lang="ts">
// Session management via nuxt-auth-utils
const { fetch } = useUserSession()

// --- UI & Form State ---
const isLoginMode = ref(true) // Toggles between Login and Register views
const loading = ref(false)    // Guards against duplicate submissions
const errorMsg = ref('')

const form = ref({
  name: '',
  email: '',
  password: ''
})

// --- Handlers ---
const handleSubmit = async () => {
  loading.value = true
  errorMsg.value = ''
  
  const endpoint = isLoginMode.value ? '/api/auth/login' : '/api/auth/register'

  try {
    await $fetch(endpoint, {
      method: 'POST',
      body: form.value
    })
    
    // Sync client-side session after a successful auth response
    await fetch()
    
  } catch (err: any) {
    // Prefer the server-provided message; fall back to a generic error
    errorMsg.value = err.data?.message || 'An unexpected error occurred. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-card">
    <h2 class="auth-title">
      {{ isLoginMode ? 'Sign In' : 'Create an Account' }}
    </h2>
    
    <form @submit.prevent="handleSubmit" class="auth-form">
      
      <div v-if="!isLoginMode" class="form-group">
        <label class="label-text">Full Name</label>
        <input 
          v-model="form.name" 
          type="text" 
          class="input-field" 
          placeholder="e.g. John Doe" 
          required
        >
      </div>
      
      <div class="form-group">
        <label class="label-text">Email Address</label>
        <input 
          v-model="form.email" 
          type="email" 
          class="input-field" 
          placeholder="you@company.com" 
          required
        >
      </div>
      
      <div class="form-group">
        <label class="label-text">Password</label>
        <input 
          v-model="form.password" 
          type="password" 
          class="input-field" 
          placeholder="••••••••" 
          required
        >
      </div>

      <div v-if="errorMsg" class="error-alert">
        {{ errorMsg }}
      </div>

      <button type="submit" :disabled="loading" class="btn-primary">
        {{ loading ? 'Please wait...' : (isLoginMode ? 'Sign In' : 'Register') }}
      </button>
    </form>

    <footer class="auth-footer">
      <span class="footer-text">{{ isLoginMode ? 'Don\'t have an account?' : 'Already have an account?' }}</span>
      <button 
        type="button" 
        @click="isLoginMode = !isLoginMode; errorMsg = ''" 
        class="btn-toggle"
      >
        {{ isLoginMode ? 'Register' : 'Sign In' }}
      </button>
    </footer>
  </div>
</template>

<style scoped src="~/assets/css/components/auth.css"></style>