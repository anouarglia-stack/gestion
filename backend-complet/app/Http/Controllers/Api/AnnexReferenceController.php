<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnnexReference;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use PhpOffice\PhpSpreadsheet\IOFactory;

class AnnexReferenceController extends Controller
{
    public function import(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:xlsx,xls|max:10240',
            'budget_type' => 'required|in:MDD,INVESTISSEMENT',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Fichier ou type de budget invalide.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $budgetType = $request->input('budget_type');

        if ($budgetType === 'MDD') {
            $sheets = [
                'Annexe 04 -26' => [
                    'payment_type' => 'EXE',
                    'reference' => 'H',
                    'creditor' => 'J',
                ],
                'Annexe 08 -26' => [
                    'payment_type' => 'RAM',
                    'reference' => 'H',
                    'creditor' => 'J',
                ],
            ];
        } else {
            $sheets = [
                'Annexe 03-2026' => [
                    'payment_type' => 'EXE',
                    'reference' => 'K',
                    'creditor' => 'M',
                ],
                'Annexe 07-26 (2)' => [
                    'payment_type' => 'RAM',
                    'reference' => 'I',
                    'creditor' => 'K',
                ],
            ];
        }

        try {
            $spreadsheet = IOFactory::load(
                $request->file('file')->getRealPath()
            );

            $rows = [];

            foreach ($sheets as $sheetName => $definition) {
                $sheet = $spreadsheet->getSheetByName($sheetName);

                if (!$sheet) {
                    return response()->json([
                        'message' => "L'onglet \"$sheetName\" est introuvable dans le fichier Excel.",
                    ], 422);
                }

                $highestRow = $sheet->getHighestRow();

                for ($rowNumber = 1; $rowNumber <= $highestRow; $rowNumber++) {
                    $article = trim((string) $sheet->getCell('C' . $rowNumber)->getFormattedValue());
                    $paragraph = trim((string) $sheet->getCell('D' . $rowNumber)->getFormattedValue());
                    $lineNumber = trim((string) $sheet->getCell('E' . $rowNumber)->getFormattedValue());
                    $rubric = trim((string) $sheet->getCell('F' . $rowNumber)->getFormattedValue());

                    if (
                        $article === '' ||
                        $paragraph === '' ||
                        $lineNumber === '' ||
                        !is_numeric($article) ||
                        !is_numeric($paragraph) ||
                        !is_numeric($lineNumber)
                    ) {
                        continue;
                    }

                    $reference = trim((string) $sheet->getCell(
                        $definition['reference'] . $rowNumber
                    )->getFormattedValue());

                    $creditor = trim((string) $sheet->getCell(
                        $definition['creditor'] . $rowNumber
                    )->getFormattedValue());

                    if ($reference === '' && $creditor === '') {
                        continue;
                    }

                    $rows[] = [
                        'budget_type' => $budgetType,
                        'payment_type' => $definition['payment_type'],
                        'article' => (int) $article,
                        'paragraph' => (int) $paragraph,
                        'line_number' => (int) $lineNumber,
                        'rubric' => $rubric !== '' ? $rubric : null,
                        'reference' => $reference !== '' ? $reference : null,
                        'creditor' => $creditor !== '' ? $creditor : null,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
            }

            if (count($rows) === 0) {
                return response()->json([
                    'message' => 'Aucune référence ou aucun créancier trouvé. Les anciennes données ont été conservées.',
                ], 422);
            }

            DB::transaction(function () use ($budgetType, $rows) {
                AnnexReference::where('budget_type', $budgetType)->delete();

                foreach (array_chunk($rows, 500) as $chunk) {
                    AnnexReference::insert($chunk);
                }
            });

            return response()->json([
                'message' => 'Les deux annexes ont été importées avec succès.',
                'imported' => count($rows),
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Erreur lors de la lecture du fichier Excel.',
                'detail' => $e->getMessage(),
            ], 500);
        }
    }
}
