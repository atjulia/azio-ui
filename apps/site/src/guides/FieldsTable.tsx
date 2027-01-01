import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@azio-ui/react';
import { Text } from '../parts/Text.tsx';

const rows = [
  ['`Input`, `Textarea`, `Select`', '`register`', "`''`"],
  ['`Checkbox`, `Switch`', '`register`', '`false`, ou `[]` no grupo'],
  [
    '`RadioGroup`, `DatePicker`, `NumberInput`, `ColorPicker`, `Combobox`',
    '`Controller`, com `onValueChange={field.onChange}`',
    "`null` no `RadioGroup` e no `NumberInput`; `''` nos outros; `[]` com `multiple`",
  ],
] as const;

export function FieldsTable() {
  return (
    <Table variant="outline" caption="Como ligar cada campo ao react-hook-form">
      <TableHeader>
        <TableRow>
          <TableHeaderCell>Campo</TableHeaderCell>
          <TableHeaderCell>Como ligar</TableHeaderCell>
          <TableHeaderCell>Valor inicial</TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(([field, how, initial]) => (
          <TableRow key={field}>
            <TableHeaderCell scope="row">
              <Text>{field}</Text>
            </TableHeaderCell>
            <TableCell>
              <Text>{how}</Text>
            </TableCell>
            <TableCell>
              <Text>{initial}</Text>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
