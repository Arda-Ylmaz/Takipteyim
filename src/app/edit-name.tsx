import { useState } from 'react';
import { Sheet, useCloseSheet } from '@/components/sheet';
import { ErrorText, FieldLabel, Input, PrimaryButton, Txt } from '@/components/ui';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import { useToast } from '@/lib/toast';

export default function EditName() {
  const { data, setName } = useStore();
  const toast = useToast();
  const close = useCloseSheet();
  const [name, setValue] = useState(data.name);
  const [touched, setTouched] = useState(false);
  const n = name.trim();
  const err = n.length === 0 ? 'İsim boş olamaz' : '';
  const changed = n !== data.name;

  const save = () => {
    if (err) return setTouched(true);
    if (changed) {
      setName(n);
      toast('İsmin kaydedildi');
    }
    close();
  };

  return (
    <Sheet title="İsmini düzenle">
      <Txt size={13.5} color={C.muted} style={{ marginTop: 10 }}>
        Selamlamalarda ve profilinde bu isim görünür.
      </Txt>
      <FieldLabel>İsim</FieldLabel>
      <Input
        value={name}
        onChangeText={setValue}
        placeholder="örn. Elif Yılmaz"
        maxLength={32}
        autoFocus
        autoCapitalize="words"
        returnKeyType="done"
        onSubmitEditing={save}
        error={touched && !!err}
      />
      {touched && !!err && <ErrorText>{err}</ErrorText>}
      <PrimaryButton style={{ marginTop: 22 }} label="Kaydet" enabled={!err} onPress={save} />
    </Sheet>
  );
}
