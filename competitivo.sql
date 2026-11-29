-- Execute no SQL Editor do projeto. Mantém as políticas atuais de study_progress.
create or replace function public.competitive_top10(p_elo text)
returns table (participante text, respondidas integer, eu boolean)
language sql stable security definer
set search_path = ''
as $$
  with bounds as (
    select (date_trunc('week', now() at time zone 'America/Sao_Paulo')::date - 7) as monday
  ), raw as (
    select p.user_id, p.item_id as question, a.value->>'time' as moment,
           a.value->'ok' as correct, null::text as finish
    from public.study_progress p
    cross join lateral jsonb_each(case when jsonb_typeof(p.value->'rankWeeks') = 'object'
      then p.value->'rankWeeks' else '{}'::jsonb end) a
    where p.kind = 'history'
    union all
    select p.user_id, a.key, a.value->>'time', a.value->'ok', p.value->>'finishedAt'
    from public.study_progress p
    cross join lateral jsonb_each(case when jsonb_typeof(p.value->'answers') = 'object'
      then p.value->'answers' else '{}'::jsonb end) a
    where p.kind = 'simulations' and p.value->>'type' = 'obj' and p.value->'finished' = 'true'::jsonb
      and a.value->>'chosen' in ('A','B','C','D') and p.value->>'finishedAt' is not null
  ), dates as (
    select *, case when moment ~ '^[0-9]{13}$' then
      to_timestamp(moment::double precision / 1000) at time zone 'America/Sao_Paulo' end as acted,
      case when finish ~ '^[0-9]{13}$' then
      to_timestamp(finish::double precision / 1000) at time zone 'America/Sao_Paulo' end as completed
    from raw where jsonb_typeof(correct) = 'boolean'
  ), effective as (
    select user_id, question, correct,
      case when date_trunc('week', acted) <> date_trunc('week', completed) then completed else acted end as stamp
    from dates where acted is not null and (finish is null or completed is not null)
  ), activity as (
    select e.* from effective e cross join bounds b
    where e.stamp >= b.monday and e.stamp < b.monday + 7
  ), unique_answers as (
    select distinct on (user_id,question) user_id, question, correct
    from activity order by user_id,question,stamp
  ), days as (
    select distinct user_id, stamp::date as d from activity
  ), islands as (
    select user_id, d - (row_number() over (partition by user_id order by d))::integer as group_day from days
  ), streaks as (
    select user_id,max(n) as streak
    from (select user_id,count(*) as n from islands group by user_id,group_day) s group by user_id
  ), totals as (
    select user_id,count(*)::integer as answers,count(*) filter (where correct = 'true'::jsonb) as hits
    from unique_answers group by user_id
  ), thresholds (priority, elo, answers, percent, days) as (
    values (1,'Prata 1',10,50,1),(2,'Prata 2',20,55,1),(3,'Prata 3',35,60,2),
    (4,'Ouro 1',50,63,2),(5,'Ouro 2',65,66,3),(6,'Ouro 3',80,69,3),
    (7,'Diamante 1',95,72,4),(8,'Diamante 2',110,75,4),(9,'Diamante 3',125,78,5),
    (10,'Mestre',140,80,5)
  )
  select 'Estudante ' || upper(substr(md5(t.user_id::text || ':' || b.monday::text),1,8)),
         t.answers, t.user_id = auth.uid()
  from totals t join streaks s using(user_id) cross join bounds b
  cross join lateral (
    select elo from thresholds l
    where t.answers >= l.answers and t.hits * 100 >= t.answers::bigint * l.percent and s.streak >= l.days
    order by l.priority desc limit 1
  ) rank
  where auth.uid() is not null and rank.elo = p_elo
  order by t.answers desc,t.hits desc,t.user_id
  limit 10;
$$;
revoke all on function public.competitive_top10(text) from public, anon;
grant execute on function public.competitive_top10(text) to authenticated;
