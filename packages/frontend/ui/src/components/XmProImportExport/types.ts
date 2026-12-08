export interface FieldMapping {
  fileField: string
  systemField: string
}

export interface ValidationErrorRow {
  id: number
  name: string
  email: string
  phone: string
  error: string
}
