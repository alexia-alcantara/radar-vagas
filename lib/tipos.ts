export type AnaliseVaga = {
  empresa: string | null;
  cargo: string;
  nivel: "junior" | "pleno" | "senior" | "nao_informado";
  modelo: "remoto" | "hibrido" | "presencial" | "nao_informado";
  resumo: string;
  requisitosQueTenho: string[];
  requisitosParciais: string[];
  requisitosQueFaltam: string[];
  compatibilidade: number;
  dica: string;
  desejaveisQueFaltam?: string[];
};