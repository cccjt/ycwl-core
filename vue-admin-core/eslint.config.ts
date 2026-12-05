import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs, configureVueProject } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'
import unocss from '@unocss/eslint-config/flat'

// To allow more languages other than `ts` in `.vue` files:
configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,jsx,vue}'],
  },

  globalIgnores(['**/dist/**', '**/node_modules/**', '**/*.test.ts', '**/*.spec.ts', '**/*.d.ts']),

  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  skipFormatting,
  eslintPluginPrettierRecommended,
  unocss,
  {
    // plugins: {
    //   prettier: pluginPrettier,
    // },
    rules: {
      'prettier/prettier': 'warn',
      '@typescript-eslint/no-unused-vars': 'off',
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-unused-expressions': 'warn',
      'vue/no-unused-vars': 'warn',
      'unocss/order': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
    },
  },
)
