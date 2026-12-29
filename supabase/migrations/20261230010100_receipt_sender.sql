-- Correct the initial disabled sender without changing the queue or its grants.
do $$
declare
  definition text:=pg_get_functiondef('nyambi_private.send_receipt()'::regprocedure);
begin
  if position('no-reply@nyambikerja.my.id' in definition)=0 then
    raise exception 'Unexpected receipt sender';
  end if;
  execute replace(definition,'no-reply@nyambikerja.my.id','noreply@nyambikerja.my.id');
end;
$$;
