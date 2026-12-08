# Ativação e operação do Rota Segura

## Aplicar as mudanças do banco

Se as seções 1–9 de `supabase_schema.sql` já foram aplicadas, execute no SQL Editor do Supabase as seções **10 e 11**, em ordem. Elas adicionam o acompanhamento temporário, identidade anônima, limites de envio, denúncias, validade de conteúdo e exclusão das linhas de demonstração conhecidas.

Depois, no painel do Supabase, ative **Authentication → Providers → Anonymous Sign-Ins**. O app não pede e-mail nem senha; essa identidade anônima serve para limitar votos repetidos e associar contribuições ao mesmo navegador. Sem essa opção, leitura do mural funciona, mas publicar, agradecer, denunciar, compartilhar ou contribuir para o mapa coletivo mostrará um erro claro.

## Revisar uma denúncia

As denúncias ficam na tabela privada `community_content_reports`. Não existe uma tela de administração pública: uma pessoa responsável pelo projeto deve revisar a fila no painel do Supabase. Denunciar não remove automaticamente o conteúdo; ele pode continuar visível até a revisão.

Para inspecionar as denúncias e o relato associado:

```sql
SELECT r.id, r.content_type, r.content_id, r.reason, r.created_at,
       t.message AS relato, a.title AS alerta
FROM public.community_content_reports AS r
LEFT JOIN public.guardian_tips AS t
  ON r.content_type = 'tip' AND t.id = r.content_id
LEFT JOIN public.community_alerts AS a
  ON r.content_type = 'alert' AND a.id = r.content_id
ORDER BY r.created_at DESC;
```

Após a revisão, oculte o conteúdo quando necessário:

```sql
UPDATE public.guardian_tips SET moderation_status = 'hidden' WHERE id = 'UUID_DO_RELATO';
UPDATE public.community_alerts SET moderation_status = 'hidden', is_active = false WHERE id = 'UUID_DO_ALERTA';
```

## Verificar um ponto de apoio

O app mostra todo ponto como não verificado por padrão. Só marque como verificado depois de confirmar endereço e funcionamento numa fonte confiável. Guarde a fonte e a data da checagem:

```sql
UPDATE public.safe_havens
SET source_name = 'Nome da fonte',
    source_url = 'https://fonte-oficial.example/ponto',
    is_verified = true,
    verified_at = now(),
    last_checked_at = now()
WHERE id = 'UUID_DO_PONTO';
```

Os sinais coletivos são anônimos por identidade de instalação, limitados por trecho/faixa/dia e mostram apenas agregados com pelo menos 20 identidades anônimas distintas na janela de 90 dias. Isso dificulta votos repetidos, mas não prova que sejam 20 pessoas distintas; várias contas anônimas ainda podem ser criadas.

## O que os prazos significam

- Alertas comunitários deixam de aparecer depois de 72 horas.
- Relatos deixam de aparecer depois de 30 dias.
- Sinais coletivos consideram as respostas mais recentes dentro de 90 dias.
- Um link de acompanhamento expira em até 12 horas; depois de concluir a caminhada, continua acessível por até uma hora com o status encerrado.
- A exclusão de dados em **Ajuda → Privacidade** remove os dados associados à identidade anônima atual no banco e encerra seus links ativos.
