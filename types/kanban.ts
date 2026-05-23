export type KanbanStatus = 
  | 'Backlog dos Indicadores'
  | 'Em Construção'
  | 'Validação Interna'
  | 'Análise do Guardião'
  | 'Aprovado';

export interface Indicator {
  id: string;
  titulo: string;
  descricao: string | null;
  criterios_aceite: string | null;
  link_apoio: string | null;
  pilar: 'Regulamentação' | 'Desenvolvimento';
  eixo: string | null;
  tipo: 'Essencial' | 'Complementar';
}

export interface EjCard {
  id: string;
  ej_id: string;
  indicator_id: string;
  status: KanbanStatus;
  prazo_interno: string | null;
  checklist_status?: Record<string, boolean>;
  indicators: Indicator;
}

export interface Ej {
  id: string;
  nome: string;
  evento_presenca?: boolean;
  faturamento_atual?: number;
}
