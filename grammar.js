/**
 * @file Parser for Stellarium Scripting Engine
 * @author Tobias Feigel <info@feigel.it>
 * @license MIT
 *
 * Stellarium Script inherits tree-sitter-javascript 0.25.0
 * (58404d8cf191d69f2674a8fd507bd5776f46cb11) and then applies the Script-goal
 * profile. grammar.js plus that exact pin and the committed lock are the
 * authored inputs. Generated parser artifacts are never edited by hand.
 *
 * Parsing an inherited family does not make that family a supported Stellarium
 * profile. Modules, JSX, decorators, and explicit resource management are
 * excluded here. let/const stay variable_declaration so existing consumers keep
 * the declaration node they already use.
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const JavaScript = require("tree-sitter-javascript/grammar");

export default grammar(JavaScript, {
  name: "stellarium",

  // Same external order as the pinned JavaScript scanner, without the trailing
  // JSX text token. JSX is not part of the Script goal.
  externals: $ => [
    $._automatic_semicolon,
    $._template_chars,
    $._ternary_qmark,
    $.html_comment,
    "||",
    $.escape_sequence,
    $.regex_pattern,
  ],

  inline: $ => [
    $._call_signature,
    $._formal_parameter,
    $._expressions,
    $._semicolon,
    $._identifier,
    $._reserved_identifier,
    $._lhs_expression,
  ],

  precedences: $ => [
    [
      "member",
      "template_call",
      "call",
      $.update_expression,
      "unary_void",
      "binary_exp",
      "binary_times",
      "binary_plus",
      "binary_shift",
      "binary_compare",
      "binary_relation",
      "binary_equality",
      "bitwise_and",
      "bitwise_xor",
      "bitwise_or",
      "logical_and",
      "logical_or",
      "ternary",
      $.sequence_expression,
      $.arrow_function,
    ],
    ["assign", $.primary_expression],
    ["member", "template_call", "new", "call", $.expression],
    ["declaration", "literal"],
    [$.primary_expression, $.statement_block, "object"],
    [$.variable_declaration, $.primary_expression],
  ],

  rules: {
    // `import` stays a reserved token so it cannot be an identifier. Module
    // forms are not statements. The immediate second token cannot occur after
    // a real `import` keyword, so this tail never parses a program.
    program: $ => seq(
      optional($.hash_bang_line),
      repeat($.statement),
      optional(seq($._import_keyword, token.immediate("import"))),
    ),

    _import_keyword: _ => "import",

    statement: $ => choice(
      $.debugger_statement,
      $.expression_statement,
      $.declaration,
      $.statement_block,
      $.if_statement,
      $.switch_statement,
      $.for_statement,
      $.for_in_statement,
      $.while_statement,
      $.do_statement,
      $.try_statement,
      $.with_statement,
      $.break_statement,
      $.continue_statement,
      $.return_statement,
      $.throw_statement,
      $.empty_statement,
      $.labeled_statement,
    ),

    declaration: $ => choice(
      $.function_declaration,
      $.generator_function_declaration,
      $.class_declaration,
      $.variable_declaration,
    ),

    // var, let, and const share one declaration node. The kind field is how
    // consumers tell them apart. This intentionally does not adopt upstream
    // lexical_declaration.
    variable_declaration: $ => seq(
      field("kind", choice("var", "let", "const")),
      seq($.variable_declarator, repeat(seq(",", $.variable_declarator))),
      $._semicolon,
    ),

    expression: $ => choice(
      $.primary_expression,
      $.assignment_expression,
      $.augmented_assignment_expression,
      $.await_expression,
      $.unary_expression,
      $.binary_expression,
      $.ternary_expression,
      $.update_expression,
      $.new_expression,
      $.yield_expression,
    ),

    for_statement: $ => seq(
      "for",
      "(",
      choice(
        field("initializer", $.variable_declaration),
        seq(field("initializer", $._expressions), ";"),
        field("initializer", $.empty_statement),
      ),
      field("condition", choice(
        seq($._expressions, ";"),
        $.empty_statement,
      )),
      field("increment", optional($._expressions)),
      ")",
      field("body", $.statement),
    ),

    _for_header: $ => seq(
      "(",
      choice(
        field("left", choice(
          $._lhs_expression,
          $.parenthesized_expression,
        )),
        seq(
          field("kind", "var"),
          field("left", choice(
            $.identifier,
            alias("of", $.identifier),
            $._destructuring_pattern,
          )),
          optional($._initializer),
        ),
        seq(
          field("kind", choice("let", "const")),
          field("left", choice(
            $.identifier,
            alias("of", $.identifier),
            $._destructuring_pattern,
          )),
          optional($._automatic_semicolon),
        ),
      ),
      field("operator", choice("in", "of")),
      field("right", $._expressions),
      ")",
    ),

    call_expression: $ => choice(
      prec("call", seq(
        field("function", $.expression),
        field("arguments", $.arguments),
      )),
      prec("template_call", seq(
        field("function", choice($.primary_expression, $.new_expression)),
        field("arguments", $.template_string),
      )),
      prec("member", seq(
        field("function", $.primary_expression),
        field("optional_chain", $.optional_chain),
        field("arguments", $.arguments),
      )),
    ),

    member_expression: $ => prec("member", seq(
      field("object", choice($.expression, $.primary_expression)),
      choice(".", field("optional_chain", $.optional_chain)),
      field("property", choice(
        $.private_property_identifier,
        reserved("properties", alias($.identifier, $.property_identifier)),
      )),
    )),

    meta_property: _ => seq("new", ".", "target"),

    class: $ => prec("literal", seq(
      "class",
      field("name", optional($.identifier)),
      optional($.class_heritage),
      field("body", $.class_body),
    )),

    class_declaration: $ => prec("declaration", seq(
      "class",
      field("name", $.identifier),
      optional($.class_heritage),
      field("body", $.class_body),
      optional($._automatic_semicolon),
    )),

    field_definition: $ => seq(
      optional("static"),
      field("property", $._property_name),
      optional($._initializer),
    ),

    method_definition: $ => seq(
      optional(choice(
        "static",
        alias(token(seq("static", /\s+/, "get", /\s*\n/)), "static get"),
      )),
      optional("async"),
      optional(choice("get", "set", "*")),
      field("name", $._property_name),
      field("parameters", $.formal_parameters),
      field("body", $.statement_block),
    ),
  },
});
