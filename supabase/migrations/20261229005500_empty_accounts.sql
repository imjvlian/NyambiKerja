-- No automatic balance for new accounts. Never rewrite a wallet with activity.
drop trigger seed_wallet on public.profiles;
drop function nyambi_private.seed_sim_wallet();
delete from public.sim_entries entry
where entry.kind='seed' and entry.operation='seed' and entry.description='Saldo awal simulasi'
  and entry.delta in (65000,12500000)
  and not exists(select from public.sim_entries other where other.account=entry.account and other.id<>entry.id);
