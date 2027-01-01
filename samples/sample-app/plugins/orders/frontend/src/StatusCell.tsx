import { defineComponent } from 'vue'
import { ElTag } from 'element-plus'
// Vue TSX demonstrates strongly typed, programmatic extension components.
export default defineComponent({
  props: { status: { type: String, required: true } },
  setup(props) {
    return () => (
      <ElTag type={props.status === '已审核' ? 'success' : 'warning'}>{props.status}</ElTag>
    )
  }
})
