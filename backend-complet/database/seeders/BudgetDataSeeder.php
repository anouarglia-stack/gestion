<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\BudgetLine;
use App\Models\Payment;
use Illuminate\Support\Facades\File;

class BudgetDataSeeder extends Seeder
{
    public function run(): void
    {
        $path = base_path('../data/source-budget-2026.json');

        if (!File::exists($path)) {
            throw new \RuntimeException('Fichier source introuvable.');
        }

        $data = json_decode(File::get($path), true, 512, JSON_THROW_ON_ERROR);

        $map = [];

        foreach ($data['lines'] as $line) {
            $row = BudgetLine::updateOrCreate(
                [
                    'budget_code' => $line['b'],
                    'article' => $line['a'],
                    'paragraph' => $line['p'],
                    'line_number' => $line['l'],
                ],
                [
                    'title' => $line['t'],
                    'group_title' => $line['g'] ?? null,
                    'source_values' => $line['v'] ?? null,
                ]
            );

            $key = implode('|', [$line['b'], $line['a'], $line['p'], $line['l']]);
            $map[$key] = $row->id;
        }

        foreach ($data['regs'] as $index => $reg) {
            $budgetCode = ($reg['b'] === 'INV') ? 'INVESTISSEMENT' : 'MDD';

            $key = implode('|', [$budgetCode, $reg['a'], $reg['p'], $reg['l']]);

            if (!isset($map[$key])) {
                continue;
            }

            $sourceKey = 'source-' . str_pad((string) ($index + 1), 6, '0', STR_PAD_LEFT);

            Payment::updateOrCreate(
                ['source_key' => $sourceKey],
                [
                    'budget_line_id' => $map[$key],
                    'payment_type' => $reg['k'],
                    'budget_type' => $reg['b'] ?? null,
                    'nature' => $reg['c'] ?? null,
                    'reference' => $reg['r'] ?? null,
                    'payment_order_number' => $reg['o'] ?? null,
                    'payment_date' => $reg['d'] ?? null,
                    'creditor' => $reg['n'] ?? null,
                    'amount' => $reg['m'] ?? 0,
                ]
            );
        }

        $this->command->info('Importation terminée : ' . count($data['regs']) . ' opérations source traitées.');
    }
}
