#!/usr/bin/env node
/*******************************************************************************
 * Copyright (c) 2026 Maxprograms.
 *
 * This program and the accompanying materials
 * are made available under the terms of the Eclipse Public License 1.0
 * which accompanies this distribution, and is available at
 * https://www.eclipse.org/org/documents/epl-v10.html
 *
 * Contributors:
 *     Maxprograms - initial API and implementation
 *******************************************************************************/

import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { TypesBookMerger } from "./typesbook.js";

export class TypesBookCli {
    
    private readonly defaultCatalogFile: string = resolve(
        dirname(fileURLToPath(import.meta.url)),
        "../catalog/catalog.xml"
    );

    public run(arguments_: string[]): number {
        try {
            const { values } = parseArgs({
                args: arguments_,
                options: {
                    catalog: {
                        type: "string",
                        short: "c"
                    },
                    help: {
                        type: "boolean",
                        short: "h"
                    },
                    input: {
                        type: "string",
                        short: "i"
                    },
                    output: {
                        type: "string",
                        short: "o"
                    }
                },
                strict: true
            });

            if (values.help) {
                console.log(this.usage());
                return 0;
            }

            const input = values.input;
            const output = values.output;
            const catalog = values.catalog ?? this.defaultCatalogFile;
            if (typeof input !== "string" || typeof output !== "string" || typeof catalog !== "string") {
                console.error(this.usage());
                return 1;
            }
            if (!existsSync(catalog)) {
                console.error("Catalog file not found: " + catalog);
                return 1;
            }

            new TypesBookMerger(catalog).merge(input, output);
            return 0;
        } catch (error) {
            console.error(error instanceof Error ? error.message : error);
            return 1;
        }
    }

    private usage(): string {
        return "Usage: typesbook -i input_file -o output_file [-c catalog_file]";
    }
}

process.exitCode = new TypesBookCli().run(process.argv.slice(2));
