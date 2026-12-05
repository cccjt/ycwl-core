# XForm

通过 schema/model 组织 Element Plus 表单。字段、校验和保存动作由消费项目定义。

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { XForm } from '@ycwlsoft/admin-core'
import type { FormSchema, XFormExpose } from '@ycwlsoft/admin-core'

const formRef = ref<XFormExpose>()
const model = reactive({ name: '' })
const schema: FormSchema[] = [
  {
    field: 'name',
    label: '姓名',
    component: 'Input',
    formItemProps: { rules: [{ required: true, message: '请输入姓名', trigger: 'blur' }] },
  },
]

/** 校验通过后由业务代码构造白名单请求参数。 */
async function handleValidate() {
  await formRef.value?.getElFormRef().value?.validate()
}
</script>

<template>
  <XForm ref="formRef" :schema="schema" :model="model" />
</template>
```

| 入口                          | 真实行为                                                                |
| ----------------------------- | ----------------------------------------------------------------------- |
| schema                        | FormSchema[]，字段配置为 field/label/component/inputProps/formItemProps |
| model                         | 初始化/同步模型，完整字段显式提供                                       |
| getFormData()                 | 返回当前对象，不是 Promise                                              |
| formModel                     | 模板组件 ref 上已解包的当前模型                                         |
| getElFormRef()                | 返回 Ref<FormInstance \| undefined>                                     |
| setValues/setProps            | 更新值/表单属性                                                         |
| addSchema/delSchema/setSchema | 动态 schema 操作                                                        |
| register                      | 两个参数：父实例与 Element Plus 表单实例                                |

schema 不负责自动调用 API；动态选项在业务 API 层加载，再写 inputProps.options。size 在当前组件中是 labelMessage 图标尺寸，不能照抄为 Element Plus 表单大小。没有 form-items/form-data/submit 这些旧文档臆造的接口。
