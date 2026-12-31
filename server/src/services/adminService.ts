import { operationsRepository } from '../repositories/operationsRepository.js'

export const audit = () => operationsRepository.audit()
