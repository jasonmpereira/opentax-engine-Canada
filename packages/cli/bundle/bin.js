#!/usr/bin/env node
import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/error.js
var require_error = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/error.js"(exports) {
    var CommanderError2 = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode;
        this.nestedError = void 0;
      }
    };
    var InvalidArgumentError2 = class extends CommanderError2 {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/argument.js
var require_argument = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/argument.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Argument2 = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.length > 3 && this._name.slice(-3) === "...") {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
    function humanReadableArgName(arg) {
      const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
      return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
    }
    exports.Argument = Argument2;
    exports.humanReadableArgName = humanReadableArgName;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/help.js
var require_help = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/help.js"(exports) {
    var { humanReadableArgName } = require_argument();
    var Help2 = class {
      constructor() {
        this.helpWidth = void 0;
        this.minWidthToWrap = 40;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * prepareContext is called by Commander after applying overrides from `Command.configureHelp()`
       * and just before calling `formatHelp()`.
       *
       * Commander just uses the helpWidth and the rest is provided for optional use by more complex subclasses.
       *
       * @param {{ error?: boolean, helpWidth?: number, outputHasColors?: boolean }} contextOptions
       */
      prepareContext(contextOptions) {
        this.helpWidth = this.helpWidth ?? contextOptions.helpWidth ?? 80;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b) => {
            return a.name().localeCompare(b.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleSubcommandTerm(helper.subcommandTerm(command))
            )
          );
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleArgumentTerm(helper.argumentTerm(argument))
            )
          );
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          return `${option.description} (${extraInfo.join(", ")})`;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescription = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescription}`;
          }
          return extraDescription;
        }
        return argument.description;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth ?? 80;
        function callFormatItem(term, description) {
          return helper.formatItem(term, termWidth, description, helper);
        }
        let output = [
          `${helper.styleTitle("Usage:")} ${helper.styleUsage(helper.commandUsage(cmd))}`,
          ""
        ];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.boxWrap(
              helper.styleCommandDescription(commandDescription),
              helpWidth
            ),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return callFormatItem(
            helper.styleArgumentTerm(helper.argumentTerm(argument)),
            helper.styleArgumentDescription(helper.argumentDescription(argument))
          );
        });
        if (argumentList.length > 0) {
          output = output.concat([
            helper.styleTitle("Arguments:"),
            ...argumentList,
            ""
          ]);
        }
        const optionList = helper.visibleOptions(cmd).map((option) => {
          return callFormatItem(
            helper.styleOptionTerm(helper.optionTerm(option)),
            helper.styleOptionDescription(helper.optionDescription(option))
          );
        });
        if (optionList.length > 0) {
          output = output.concat([
            helper.styleTitle("Options:"),
            ...optionList,
            ""
          ]);
        }
        if (helper.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return callFormatItem(
              helper.styleOptionTerm(helper.optionTerm(option)),
              helper.styleOptionDescription(helper.optionDescription(option))
            );
          });
          if (globalOptionList.length > 0) {
            output = output.concat([
              helper.styleTitle("Global Options:"),
              ...globalOptionList,
              ""
            ]);
          }
        }
        const commandList = helper.visibleCommands(cmd).map((cmd2) => {
          return callFormatItem(
            helper.styleSubcommandTerm(helper.subcommandTerm(cmd2)),
            helper.styleSubcommandDescription(helper.subcommandDescription(cmd2))
          );
        });
        if (commandList.length > 0) {
          output = output.concat([
            helper.styleTitle("Commands:"),
            ...commandList,
            ""
          ]);
        }
        return output.join("\n");
      }
      /**
       * Return display width of string, ignoring ANSI escape sequences. Used in padding and wrapping calculations.
       *
       * @param {string} str
       * @returns {number}
       */
      displayWidth(str) {
        return stripColor(str).length;
      }
      /**
       * Style the title for displaying in the help. Called with 'Usage:', 'Options:', etc.
       *
       * @param {string} str
       * @returns {string}
       */
      styleTitle(str) {
        return str;
      }
      styleUsage(str) {
        return str.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word === "[command]") return this.styleSubcommandText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleCommandText(word);
        }).join(" ");
      }
      styleCommandDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleOptionDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleSubcommandDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleArgumentDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleDescriptionText(str) {
        return str;
      }
      styleOptionTerm(str) {
        return this.styleOptionText(str);
      }
      styleSubcommandTerm(str) {
        return str.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleSubcommandText(word);
        }).join(" ");
      }
      styleArgumentTerm(str) {
        return this.styleArgumentText(str);
      }
      styleOptionText(str) {
        return str;
      }
      styleArgumentText(str) {
        return str;
      }
      styleSubcommandText(str) {
        return str;
      }
      styleCommandText(str) {
        return str;
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Detect manually wrapped and indented strings by checking for line break followed by whitespace.
       *
       * @param {string} str
       * @returns {boolean}
       */
      preformatted(str) {
        return /\n[^\S\r\n]/.test(str);
      }
      /**
       * Format the "item", which consists of a term and description. Pad the term and wrap the description, indenting the following lines.
       *
       * So "TTT", 5, "DDD DDDD DD DDD" might be formatted for this.helpWidth=17 like so:
       *   TTT  DDD DDDD
       *        DD DDD
       *
       * @param {string} term
       * @param {number} termWidth
       * @param {string} description
       * @param {Help} helper
       * @returns {string}
       */
      formatItem(term, termWidth, description, helper) {
        const itemIndent = 2;
        const itemIndentStr = " ".repeat(itemIndent);
        if (!description) return itemIndentStr + term;
        const paddedTerm = term.padEnd(
          termWidth + term.length - helper.displayWidth(term)
        );
        const spacerWidth = 2;
        const helpWidth = this.helpWidth ?? 80;
        const remainingWidth = helpWidth - termWidth - spacerWidth - itemIndent;
        let formattedDescription;
        if (remainingWidth < this.minWidthToWrap || helper.preformatted(description)) {
          formattedDescription = description;
        } else {
          const wrappedDescription = helper.boxWrap(description, remainingWidth);
          formattedDescription = wrappedDescription.replace(
            /\n/g,
            "\n" + " ".repeat(termWidth + spacerWidth)
          );
        }
        return itemIndentStr + paddedTerm + " ".repeat(spacerWidth) + formattedDescription.replace(/\n/g, `
${itemIndentStr}`);
      }
      /**
       * Wrap a string at whitespace, preserving existing line breaks.
       * Wrapping is skipped if the width is less than `minWidthToWrap`.
       *
       * @param {string} str
       * @param {number} width
       * @returns {string}
       */
      boxWrap(str, width) {
        if (width < this.minWidthToWrap) return str;
        const rawLines = str.split(/\r\n|\n/);
        const chunkPattern = /[\s]*[^\s]+/g;
        const wrappedLines = [];
        rawLines.forEach((line) => {
          const chunks = line.match(chunkPattern);
          if (chunks === null) {
            wrappedLines.push("");
            return;
          }
          let sumChunks = [chunks.shift()];
          let sumWidth = this.displayWidth(sumChunks[0]);
          chunks.forEach((chunk) => {
            const visibleWidth = this.displayWidth(chunk);
            if (sumWidth + visibleWidth <= width) {
              sumChunks.push(chunk);
              sumWidth += visibleWidth;
              return;
            }
            wrappedLines.push(sumChunks.join(""));
            const nextChunk = chunk.trimStart();
            sumChunks = [nextChunk];
            sumWidth = this.displayWidth(nextChunk);
          });
          wrappedLines.push(sumChunks.join(""));
        });
        return wrappedLines.join("\n");
      }
    };
    function stripColor(str) {
      const sgrPattern = /\x1b\[\d*(;\d*)*m/g;
      return str.replace(sgrPattern, "");
    }
    exports.Help = Help2;
    exports.stripColor = stripColor;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/option.js
var require_option = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/option.js"(exports) {
    var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var Option2 = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = /\w\.\.\.[>\]]$/.test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names) {
        this.conflictsWith = this.conflictsWith.concat(names);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _concatValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        return previous.concat(value);
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError2(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._concatValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as an object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        if (this.negate) {
          return camelcase(this.name().replace(/^no-/, ""));
        }
        return camelcase(this.name());
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    var DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value);
      }
    };
    function camelcase(str) {
      return str.split("-").reduce((str2, word) => {
        return str2 + word[0].toUpperCase() + word.slice(1);
      });
    }
    function splitOptionFlags(flags) {
      let shortFlag;
      let longFlag;
      const shortFlagExp = /^-[^-]$/;
      const longFlagExp = /^--[^-]/;
      const flagParts = flags.split(/[ |,]+/).concat("guard");
      if (shortFlagExp.test(flagParts[0])) shortFlag = flagParts.shift();
      if (longFlagExp.test(flagParts[0])) longFlag = flagParts.shift();
      if (!shortFlag && shortFlagExp.test(flagParts[0]))
        shortFlag = flagParts.shift();
      if (!shortFlag && longFlagExp.test(flagParts[0])) {
        shortFlag = longFlag;
        longFlag = flagParts.shift();
      }
      if (flagParts[0].startsWith("-")) {
        const unsupportedFlag = flagParts[0];
        const baseError = `option creation failed due to '${unsupportedFlag}' in option flags '${flags}'`;
        if (/^-[^-][^-]/.test(unsupportedFlag))
          throw new Error(
            `${baseError}
- a short flag is a single dash and a single character
  - either use a single dash and a single character (for a short flag)
  - or use a double dash for a long option (and can have two, like '--ws, --workspace')`
          );
        if (shortFlagExp.test(unsupportedFlag))
          throw new Error(`${baseError}
- too many short flags`);
        if (longFlagExp.test(unsupportedFlag))
          throw new Error(`${baseError}
- too many long flags`);
        throw new Error(`${baseError}
- unrecognised flag format`);
      }
      if (shortFlag === void 0 && longFlag === void 0)
        throw new Error(
          `option creation failed due to no flags found in '${flags}'.`
        );
      return { shortFlag, longFlag };
    }
    exports.Option = Option2;
    exports.DualOptions = DualOptions;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/suggestSimilar.js"(exports) {
    var maxDistance = 3;
    function editDistance(a, b) {
      if (Math.abs(a.length - b.length) > maxDistance)
        return Math.max(a.length, b.length);
      const d = [];
      for (let i = 0; i <= a.length; i++) {
        d[i] = [i];
      }
      for (let j = 0; j <= b.length; j++) {
        d[0][j] = j;
      }
      for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
          let cost = 1;
          if (a[i - 1] === b[j - 1]) {
            cost = 0;
          } else {
            cost = 1;
          }
          d[i][j] = Math.min(
            d[i - 1][j] + 1,
            // deletion
            d[i][j - 1] + 1,
            // insertion
            d[i - 1][j - 1] + cost
            // substitution
          );
          if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
            d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
          }
        }
      }
      return d[a.length][b.length];
    }
    function suggestSimilar(word, candidates) {
      if (!candidates || candidates.length === 0) return "";
      candidates = Array.from(new Set(candidates));
      const searchingOptions = word.startsWith("--");
      if (searchingOptions) {
        word = word.slice(2);
        candidates = candidates.map((candidate) => candidate.slice(2));
      }
      let similar = [];
      let bestDistance = maxDistance;
      const minSimilarity = 0.4;
      candidates.forEach((candidate) => {
        if (candidate.length <= 1) return;
        const distance = editDistance(word, candidate);
        const length = Math.max(word.length, candidate.length);
        const similarity = (length - distance) / length;
        if (similarity > minSimilarity) {
          if (distance < bestDistance) {
            bestDistance = distance;
            similar = [candidate];
          } else if (distance === bestDistance) {
            similar.push(candidate);
          }
        }
      });
      similar.sort((a, b) => a.localeCompare(b));
      if (searchingOptions) {
        similar = similar.map((candidate) => `--${candidate}`);
      }
      if (similar.length > 1) {
        return `
(Did you mean one of ${similar.join(", ")}?)`;
      }
      if (similar.length === 1) {
        return `
(Did you mean ${similar[0]}?)`;
      }
      return "";
    }
    exports.suggestSimilar = suggestSimilar;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/command.js
var require_command = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/lib/command.js"(exports) {
    var EventEmitter = __require("node:events").EventEmitter;
    var childProcess = __require("node:child_process");
    var path = __require("node:path");
    var fs = __require("node:fs");
    var process2 = __require("node:process");
    var { Argument: Argument2, humanReadableArgName } = require_argument();
    var { CommanderError: CommanderError2 } = require_error();
    var { Help: Help2, stripColor } = require_help();
    var { Option: Option2, DualOptions } = require_option();
    var { suggestSimilar } = require_suggestSimilar();
    var Command2 = class _Command extends EventEmitter {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = false;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._savedState = null;
        this._outputConfiguration = {
          writeOut: (str) => process2.stdout.write(str),
          writeErr: (str) => process2.stderr.write(str),
          outputError: (str, write) => write(str),
          getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : void 0,
          getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : void 0,
          getOutHasColors: () => useColor() ?? (process2.stdout.isTTY && process2.stdout.hasColors?.()),
          getErrHasColors: () => useColor() ?? (process2.stderr.isTTY && process2.stderr.hasColors?.()),
          stripColor: (str) => stripColor(str)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help2(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // change how output being written, defaults to stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // change how output being written for errors, defaults to writeErr
       *     outputError(str, write) // used for displaying errors and not used for displaying help
       *     // specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // color support, currently only used with Help
       *     getOutHasColors()
       *     getErrHasColors()
       *     stripColor() // used to remove ANSI escape codes if output does not have colors
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        Object.assign(this._outputConfiguration, configuration);
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument2(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [fn] - custom argument processing function
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, fn, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof fn === "function") {
          argument.default(defaultValue).argParser(fn);
        } else {
          argument.default(fn);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names) {
        names.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument && previousArgument.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          return this;
        }
        enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError2(exitCode, code, message));
        }
        process2.exit(exitCode);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option2(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target, value, previous, invalidArgumentMessage) {
        try {
          return target.parseArg(value, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.negate) {
          const positiveLongFlag = option.long.replace(/^--no-/, "--");
          if (!this._findOption(positiveLongFlag)) {
            this.setOptionValueWithSource(
              name,
              option.defaultValue === void 0 ? true : option.defaultValue,
              "default"
            );
          }
        } else if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._concatValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option2) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('--pt, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value) {
        return this.setOptionValueWithSource(key, value, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value;
        } else {
          this._optionValues[key] = value;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (cmd.getOptionValueSource(key) !== void 0) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (process2.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = process2.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = process2.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (process2.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      _prepareForParse() {
        if (this._savedState === null) {
          this.saveStateBeforeParse();
        } else {
          this.restoreStateBeforeParse();
        }
      }
      /**
       * Called the first time parse is called to save state and allow a restore before subsequent calls to parse.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state saved.
       */
      saveStateBeforeParse() {
        this._savedState = {
          // name is stable if supplied by author, but may be unspecified for root command and deduced during parsing
          _name: this._name,
          // option values before parse have default values (including false for negated options)
          // shallow clones
          _optionValues: { ...this._optionValues },
          _optionValueSources: { ...this._optionValueSources }
        };
      }
      /**
       * Restore state before parse for calls after the first.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state restored.
       */
      restoreStateBeforeParse() {
        if (this._storeOptionsAsProperties)
          throw new Error(`Can not call parse again when storeOptionsAsProperties is true.
- either make a new Command for each call to parse, or stop storing options as properties`);
        this._name = this._savedState._name;
        this._scriptPath = null;
        this.rawArgs = [];
        this._optionValues = { ...this._savedState._optionValues };
        this._optionValueSources = { ...this._savedState._optionValueSources };
        this.args = [];
        this.processedArgs = [];
      }
      /**
       * Throw if expected executable is missing. Add lots of help for author.
       *
       * @param {string} executableFile
       * @param {string} executableDir
       * @param {string} subcommandName
       */
      _checkForMissingExecutable(executableFile, executableDir, subcommandName) {
        if (fs.existsSync(executableFile)) return;
        const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
        const executableMissing = `'${executableFile}' does not exist
 - if '${subcommandName}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
        throw new Error(executableMissing);
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        let launchWithNode = false;
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName) {
          const localBin = path.resolve(baseDir, baseName);
          if (fs.existsSync(localBin)) return localBin;
          if (sourceExt.includes(path.extname(baseName))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => fs.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = fs.realpathSync(this._scriptPath);
          } catch {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = path.resolve(
            path.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = path.basename(
              this._scriptPath,
              path.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        launchWithNode = sourceExt.includes(path.extname(executableFile));
        let proc;
        if (process2.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(process2.execArgv).concat(args);
            proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
          } else {
            proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          this._checkForMissingExecutable(
            executableFile,
            executableDir,
            subcommand._name
          );
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            process2.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            process2.exit(code);
          } else {
            exitCallback(
              new CommanderError2(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            this._checkForMissingExecutable(
              executableFile,
              executableDir,
              subcommand._name
            );
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            process2.exit(1);
          } else {
            const wrappedError = new CommanderError2(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        subCommand._prepareForParse();
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i) => {
          if (arg.required && this.args[i] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value, previous) => {
          let parsedValue = value;
          if (value !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value = this.args.slice(index);
              if (declaredArg.parseArg) {
                value = value.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value === void 0) {
              value = [];
            }
          } else if (index < this.args.length) {
            value = this.args[index];
            if (declaredArg.parseArg) {
              value = myParseArg(declaredArg, value, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise && promise.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent && this.parent.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Side effects: modifies command by storing options. Does not reset state if called again.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} argv
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(argv) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        const args = argv.slice();
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        let activeVariadicOption = null;
        while (args.length) {
          const arg = args.shift();
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args);
            break;
          }
          if (activeVariadicOption && !maybeOption(arg)) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value = args.shift();
                if (value === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value);
              } else if (option.optional) {
                let value = null;
                if (args.length > 0 && !maybeOption(args[0])) {
                  value = args.shift();
                }
                this.emit(`option:${option.name()}`, value);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                args.unshift(`-${arg.slice(2)}`);
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (maybeOption(arg)) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg);
              if (args.length > 0) operands.push(...args);
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg);
              if (args.length > 0) unknown.push(...args);
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg);
            if (args.length > 0) dest.push(...args);
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i = 0; i < len; i++) {
            const key = this.options[i].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in process2.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target) => target.negate && optionKey === target.attributeName()
          );
          const positiveOption = this.options.find(
            (target) => !target.negate && optionKey === target.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str, flags, description) {
        if (str === void 0) return this._version;
        this._version = str;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str}
`);
          this._exit(0, "commander.version", str);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str, argsDescription) {
        if (str === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str) {
        if (str === void 0) return this._summary;
        this._summary = str;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str) {
        if (str === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str) {
        if (str === void 0) return this._name;
        this._name = str;
        return this;
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or require.main.filename, or __filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(require.main.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = path.basename(filename, path.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(__dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path2) {
        if (path2 === void 0) return this._executableDir;
        this._executableDir = path2;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        const context = this._getOutputContext(contextOptions);
        helper.prepareContext({
          error: context.error,
          helpWidth: context.helpWidth,
          outputHasColors: context.hasColors
        });
        const text = helper.formatHelp(this, helper);
        if (context.hasColors) return text;
        return this._outputConfiguration.stripColor(text);
      }
      /**
       * @typedef HelpContext
       * @type {object}
       * @property {boolean} error
       * @property {number} helpWidth
       * @property {boolean} hasColors
       * @property {function} write - includes stripColor if needed
       *
       * @returns {HelpContext}
       * @private
       */
      _getOutputContext(contextOptions) {
        contextOptions = contextOptions || {};
        const error = !!contextOptions.error;
        let baseWrite;
        let hasColors;
        let helpWidth;
        if (error) {
          baseWrite = (str) => this._outputConfiguration.writeErr(str);
          hasColors = this._outputConfiguration.getErrHasColors();
          helpWidth = this._outputConfiguration.getErrHelpWidth();
        } else {
          baseWrite = (str) => this._outputConfiguration.writeOut(str);
          hasColors = this._outputConfiguration.getOutHasColors();
          helpWidth = this._outputConfiguration.getOutHelpWidth();
        }
        const write = (str) => {
          if (!hasColors) str = this._outputConfiguration.stripColor(str);
          return baseWrite(str);
        };
        return { error, write, hasColors, helpWidth };
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const outputContext = this._getOutputContext(contextOptions);
        const eventContext = {
          error: outputContext.error,
          write: outputContext.write,
          command: this
        };
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", eventContext));
        this.emit("beforeHelp", eventContext);
        let helpInformation = this.helpInformation({ error: outputContext.error });
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        outputContext.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", eventContext);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", eventContext)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help' 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            this._helpOption = this._helpOption ?? void 0;
          } else {
            this._helpOption = null;
          }
          return this;
        }
        flags = flags ?? "-h, --help";
        description = description ?? "display help for command";
        this._helpOption = this.createOption(flags, description);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode = Number(process2.exitCode ?? 0);
        if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode = 1;
        }
        this._exit(exitCode, "commander.help", "(outputHelp)");
      }
      /**
       * // Do a little typing to coordinate emit and listener for the help text events.
       * @typedef HelpTextEventContext
       * @type {object}
       * @property {boolean} error
       * @property {Command} command
       * @property {function} write
       */
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position, text) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position}Help`;
        this.on(helpEvent, (context) => {
          let helpStr;
          if (typeof text === "function") {
            helpStr = text({ error: context.error, command: context.command });
          } else {
            helpStr = text;
          }
          if (helpStr) {
            context.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
    function incrementNodeInspectorPort(args) {
      return args.map((arg) => {
        if (!arg.startsWith("--inspect")) {
          return arg;
        }
        let debugOption;
        let debugHost = "127.0.0.1";
        let debugPort = "9229";
        let match;
        if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
          debugOption = match[1];
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
          debugOption = match[1];
          if (/^\d+$/.test(match[3])) {
            debugPort = match[3];
          } else {
            debugHost = match[3];
          }
        } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
          debugOption = match[1];
          debugHost = match[3];
          debugPort = match[4];
        }
        if (debugOption && debugPort !== "0") {
          return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
        }
        return arg;
      });
    }
    function useColor() {
      if (process2.env.NO_COLOR || process2.env.FORCE_COLOR === "0" || process2.env.FORCE_COLOR === "false")
        return false;
      if (process2.env.FORCE_COLOR || process2.env.CLICOLOR_FORCE !== void 0)
        return true;
      return void 0;
    }
    exports.Command = Command2;
    exports.useColor = useColor;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/index.js
var require_commander = __commonJS({
  "../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/index.js"(exports) {
    var { Argument: Argument2 } = require_argument();
    var { Command: Command2 } = require_command();
    var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
    var { Help: Help2 } = require_help();
    var { Option: Option2 } = require_option();
    exports.program = new Command2();
    exports.createCommand = (name) => new Command2(name);
    exports.createOption = (flags, description) => new Option2(flags, description);
    exports.createArgument = (name, description) => new Argument2(name, description);
    exports.Command = Command2;
    exports.Option = Option2;
    exports.Argument = Argument2;
    exports.Help = Help2;
    exports.CommanderError = CommanderError2;
    exports.InvalidArgumentError = InvalidArgumentError2;
    exports.InvalidOptionArgumentError = InvalidArgumentError2;
  }
});

// ../../node_modules/.pnpm/picocolors@1.1.1/node_modules/picocolors/picocolors.js
var require_picocolors = __commonJS({
  "../../node_modules/.pnpm/picocolors@1.1.1/node_modules/picocolors/picocolors.js"(exports, module) {
    var p = process || {};
    var argv = p.argv || [];
    var env = p.env || {};
    var isColorSupported = !(!!env.NO_COLOR || argv.includes("--no-color")) && (!!env.FORCE_COLOR || argv.includes("--color") || p.platform === "win32" || (p.stdout || {}).isTTY && env.TERM !== "dumb" || !!env.CI);
    var formatter = (open, close, replace = open) => (input) => {
      let string = "" + input, index = string.indexOf(close, open.length);
      return ~index ? open + replaceClose(string, close, replace, index) + close : open + string + close;
    };
    var replaceClose = (string, close, replace, index) => {
      let result = "", cursor = 0;
      do {
        result += string.substring(cursor, index) + replace;
        cursor = index + close.length;
        index = string.indexOf(close, cursor);
      } while (~index);
      return result + string.substring(cursor);
    };
    var createColors = (enabled = isColorSupported) => {
      let f = enabled ? formatter : () => String;
      return {
        isColorSupported: enabled,
        reset: f("\x1B[0m", "\x1B[0m"),
        bold: f("\x1B[1m", "\x1B[22m", "\x1B[22m\x1B[1m"),
        dim: f("\x1B[2m", "\x1B[22m", "\x1B[22m\x1B[2m"),
        italic: f("\x1B[3m", "\x1B[23m"),
        underline: f("\x1B[4m", "\x1B[24m"),
        inverse: f("\x1B[7m", "\x1B[27m"),
        hidden: f("\x1B[8m", "\x1B[28m"),
        strikethrough: f("\x1B[9m", "\x1B[29m"),
        black: f("\x1B[30m", "\x1B[39m"),
        red: f("\x1B[31m", "\x1B[39m"),
        green: f("\x1B[32m", "\x1B[39m"),
        yellow: f("\x1B[33m", "\x1B[39m"),
        blue: f("\x1B[34m", "\x1B[39m"),
        magenta: f("\x1B[35m", "\x1B[39m"),
        cyan: f("\x1B[36m", "\x1B[39m"),
        white: f("\x1B[37m", "\x1B[39m"),
        gray: f("\x1B[90m", "\x1B[39m"),
        bgBlack: f("\x1B[40m", "\x1B[49m"),
        bgRed: f("\x1B[41m", "\x1B[49m"),
        bgGreen: f("\x1B[42m", "\x1B[49m"),
        bgYellow: f("\x1B[43m", "\x1B[49m"),
        bgBlue: f("\x1B[44m", "\x1B[49m"),
        bgMagenta: f("\x1B[45m", "\x1B[49m"),
        bgCyan: f("\x1B[46m", "\x1B[49m"),
        bgWhite: f("\x1B[47m", "\x1B[49m"),
        blackBright: f("\x1B[90m", "\x1B[39m"),
        redBright: f("\x1B[91m", "\x1B[39m"),
        greenBright: f("\x1B[92m", "\x1B[39m"),
        yellowBright: f("\x1B[93m", "\x1B[39m"),
        blueBright: f("\x1B[94m", "\x1B[39m"),
        magentaBright: f("\x1B[95m", "\x1B[39m"),
        cyanBright: f("\x1B[96m", "\x1B[39m"),
        whiteBright: f("\x1B[97m", "\x1B[39m"),
        bgBlackBright: f("\x1B[100m", "\x1B[49m"),
        bgRedBright: f("\x1B[101m", "\x1B[49m"),
        bgGreenBright: f("\x1B[102m", "\x1B[49m"),
        bgYellowBright: f("\x1B[103m", "\x1B[49m"),
        bgBlueBright: f("\x1B[104m", "\x1B[49m"),
        bgMagentaBright: f("\x1B[105m", "\x1B[49m"),
        bgCyanBright: f("\x1B[106m", "\x1B[49m"),
        bgWhiteBright: f("\x1B[107m", "\x1B[49m")
      };
    };
    module.exports = createColors();
    module.exports.createColors = createColors;
  }
});

// ../../node_modules/.pnpm/commander@13.1.0/node_modules/commander/esm.mjs
var import_index = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  // deprecated old name
  Command,
  Argument,
  Option,
  Help
} = import_index.default;

// dist/commands/check.js
var import_picocolors2 = __toESM(require_picocolors(), 1);
import { readFileSync, writeFileSync } from "node:fs";

// ../core/dist/ast.js
function childrenOf(expr) {
  switch (expr.kind) {
    case "money":
    case "int":
    case "bool":
    case "enum":
    case "fact":
    case "rule":
    case "param":
    case "unsupported":
      return [];
    case "mulDiv":
      return [expr.a, expr.b, expr.c];
    case "add":
    case "min":
    case "max":
    case "and":
    case "or":
      return expr.args;
    case "sub":
      return [expr.left, expr.right];
    case "mulRate":
      return [expr.base];
    case "mulInt":
      return [expr.base, expr.count];
    case "max0":
    case "not":
      return [expr.arg];
    case "clamp":
      return [expr.value, expr.lo, expr.hi];
    case "roundToDollar":
    case "stepUnits":
      return [expr.value];
    case "cmp":
      return [expr.left, expr.right];
    case "if":
      return [expr.cond, expr.then, expr.else];
    case "brackets":
      return [expr.base];
    case "match": {
      const kids = [expr.on, ...expr.cases.map((c12) => c12.value)];
      if (expr.else)
        kids.push(expr.else);
      return kids;
    }
  }
}
function walkExpr(expr, visit) {
  visit(expr);
  for (const child of childrenOf(expr))
    walkExpr(child, visit);
}
function valueToJSON(v) {
  switch (v.type) {
    case "money":
      return { type: "money", value: v.cents.toString() };
    case "int":
      return { type: "int", value: v.value.toString() };
    case "bool":
      return { type: "bool", value: v.value };
    case "enum":
      return { type: "enum", value: v.value };
  }
}
function valueFromJSON(tv) {
  switch (tv.type) {
    case "money": {
      if (typeof tv.value !== "string") {
        throw new TypeError("money value must be a string of cents");
      }
      if (!/^-?\d+$/.test(tv.value)) {
        throw new TypeError(`invalid money value: ${JSON.stringify(tv.value)}`);
      }
      return { type: "money", cents: BigInt(tv.value) };
    }
    case "int": {
      if (typeof tv.value !== "string") {
        throw new TypeError("int value must be a decimal string");
      }
      if (!/^-?\d+$/.test(tv.value)) {
        throw new TypeError(`invalid int value: ${JSON.stringify(tv.value)}`);
      }
      return { type: "int", value: BigInt(tv.value) };
    }
    case "bool": {
      if (typeof tv.value !== "boolean") {
        throw new TypeError("bool value must be a boolean");
      }
      return { type: "bool", value: tv.value };
    }
    case "enum": {
      if (typeof tv.value !== "string") {
        throw new TypeError("enum value must be a string");
      }
      return { type: "enum", value: tv.value };
    }
    default:
      throw new TypeError(`unknown value type: ${tv.type}`);
  }
}

// ../core/dist/money.js
function divRound(n, d, mode) {
  if (d === 0n)
    throw new RangeError("division by zero");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const q = n / d;
  const r = n % d;
  if (r === 0n)
    return q;
  const neg = n < 0n;
  const twiceAbsRem = (r < 0n ? -r : r) * 2n;
  switch (mode) {
    case "floor":
      return neg ? q - 1n : q;
    case "ceil":
      return neg ? q : q + 1n;
    case "half-up":
      if (twiceAbsRem >= d)
        return neg ? q - 1n : q + 1n;
      return q;
    case "half-even":
      if (twiceAbsRem > d)
        return neg ? q - 1n : q + 1n;
      if (twiceAbsRem < d)
        return q;
      return q % 2n === 0n ? q : neg ? q - 1n : q + 1n;
  }
}
function mulRate(cents2, rate, mode) {
  if (rate.den === 0n)
    throw new RangeError("rate with zero denominator");
  return divRound(cents2 * rate.num, rate.den, mode);
}
function max0(cents2) {
  return cents2 < 0n ? 0n : cents2;
}
function roundToDollar(cents2, mode) {
  return divRound(cents2, 100n, mode) * 100n;
}
function stepUnits(value, unit, mode) {
  if (unit <= 0n)
    throw new RangeError("stepUnits requires a positive unit");
  return divRound(value, unit, mode);
}
function parseDollars(input) {
  if (typeof input === "number") {
    if (!Number.isSafeInteger(input)) {
      throw new TypeError(`non-integer dollar amount ${input} must be a string (e.g. "1234.56") so it stays exact`);
    }
    return BigInt(input) * 100n;
  }
  const s = input.trim().replace(/^\$/, "").replace(/,/g, "");
  const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) {
    throw new TypeError(`invalid money amount ${JSON.stringify(input)} \u2014 use dollars like 50000, "$50,000", or "1234.56"`);
  }
  const [, sign, whole, frac] = m;
  const cents2 = BigInt(whole) * 100n + BigInt((frac ?? "").padEnd(2, "0") || "0");
  return sign === "-" ? -cents2 : cents2;
}
function parseCents(s) {
  if (!/^-?\d+$/.test(s)) {
    throw new TypeError(`invalid cents literal: ${JSON.stringify(s)}`);
  }
  return BigInt(s);
}
function parseInt_(s) {
  if (!/^-?\d+$/.test(s)) {
    throw new TypeError(`invalid integer literal: ${JSON.stringify(s)}`);
  }
  return BigInt(s);
}

// ../core/dist/canonical.js
var objectCache = /* @__PURE__ */ new WeakMap();
function canonical(value) {
  return serialize(value, "$");
}
function serialize(value, path) {
  if (value === null)
    return "null";
  switch (typeof value) {
    case "boolean":
      return value ? "true" : "false";
    case "string":
      return JSON.stringify(value);
    case "number":
      if (!Number.isSafeInteger(value)) {
        throw new TypeError(`canonical: non-integer number at ${path} (${value}) \u2014 numerics must be decimal strings`);
      }
      return String(value);
    case "bigint":
      throw new TypeError(`canonical: bigint at ${path} \u2014 convert to a decimal string at the boundary`);
    case "undefined":
      throw new TypeError(`canonical: undefined at ${path}`);
    case "object": {
      const cached2 = objectCache.get(value);
      if (cached2 !== void 0)
        return cached2;
      let out;
      if (Array.isArray(value)) {
        out = `[${value.map((v, i) => serialize(v, `${path}[${i}]`)).join(",")}]`;
      } else {
        const obj = value;
        const keys = Object.keys(obj).filter((k) => obj[k] !== void 0).sort();
        const parts = keys.map((k) => `${JSON.stringify(k)}:${serialize(obj[k], `${path}.${k}`)}`);
        out = `{${parts.join(",")}}`;
      }
      objectCache.set(value, out);
      return out;
    }
    default:
      throw new TypeError(`canonical: unsupported ${typeof value} at ${path}`);
  }
}

// ../core/dist/sha256.js
var K = new Uint32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
var HEX = "0123456789abcdef";
function sha256HexPure(input) {
  const data = new TextEncoder().encode(input);
  const byteLen = data.length;
  const padded = new Uint8Array((byteLen + 8 >> 6) + 1 << 6);
  padded.set(data);
  padded[byteLen] = 128;
  const view = new DataView(padded.buffer);
  const bitLen = BigInt(byteLen) * 8n;
  view.setUint32(padded.length - 8, Number(bitLen >> 32n), false);
  view.setUint32(padded.length - 4, Number(bitLen & 0xffffffffn), false);
  let h0 = 1779033703, h1 = 3144134277, h2 = 1013904242, h3 = 2773480762;
  let h4 = 1359893119, h5 = 2600822924, h6 = 528734635, h7 = 1541459225;
  const w = new Uint32Array(64);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++)
      w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15];
      const y = w[i - 2];
      const s0 = (x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3;
      const s1 = (y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 | 0;
    }
    let a = h0, b = h1, c12 = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      const ch = e & f ^ ~e & g;
      const t1 = h + S1 + ch + K[i] + w[i] | 0;
      const S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      const maj = a & b ^ a & c12 ^ b & c12;
      const t2 = S0 + maj | 0;
      h = g;
      g = f;
      f = e;
      e = d + t1 | 0;
      d = c12;
      c12 = b;
      b = a;
      a = t1 + t2 | 0;
    }
    h0 = h0 + a | 0;
    h1 = h1 + b | 0;
    h2 = h2 + c12 | 0;
    h3 = h3 + d | 0;
    h4 = h4 + e | 0;
    h5 = h5 + f | 0;
    h6 = h6 + g | 0;
    h7 = h7 + h | 0;
  }
  let out = "";
  for (const word of [h0, h1, h2, h3, h4, h5, h6, h7]) {
    for (let shift = 28; shift >= 0; shift -= 4) {
      out += HEX[word >>> shift & 15];
    }
  }
  return out;
}

// ../core/dist/hash.js
function sha256Hex(input) {
  return sha256HexPure(input);
}
function hashOf(value) {
  return `sha256:${sha256Hex(canonical(value))}`;
}
function ruleHash(rule34) {
  return hashOf(rule34);
}
function merkleRoot(rules2, facts2 = []) {
  const ordered = [...rules2].sort((a, b) => a.id.localeCompare(b.id) || a.version - b.version);
  let level = ordered.map((r) => sha256Hex(canonical(r)));
  if (facts2.length > 0) {
    const orderedFacts = [...facts2].sort((a, b) => a.id.localeCompare(b.id));
    level.push(sha256Hex(canonical({ facts: orderedFacts })));
  }
  if (level.length === 0)
    return `sha256:${sha256Hex("")}`;
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : level[i];
      next.push(sha256Hex(`${left}|${right}`));
    }
    level = next;
  }
  return `sha256:${level[0]}`;
}

// ../core/dist/errors.js
var OpenTaxError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
  /** Structured, code-specific details. Subclasses override. */
  data() {
    return {};
  }
  /** The whole error as one JSON-safe object. */
  toJSON() {
    return { code: this.code, message: this.message, data: this.data() };
  }
};
var NeedsFactsError = class extends OpenTaxError {
  missing;
  constructor(missing) {
    super("NEEDS_FACTS", `cannot evaluate: missing fact(s): ${missing.map((m) => m.factId).join(", ")}`);
    this.missing = missing;
  }
  data() {
    return { missing: this.missing };
  }
};
var CycleError = class extends OpenTaxError {
  path;
  constructor(path) {
    super("RULE_CYCLE", `rule dependency cycle: ${path.join(" -> ")}`);
    this.path = path;
  }
  data() {
    return { path: this.path };
  }
};
var NoApplicableRuleError = class extends OpenTaxError {
  ruleId;
  asOf;
  knownVersions;
  constructor(ruleId, asOf, knownVersions) {
    super("NO_APPLICABLE_RULE", `no applicable rule "${ruleId}" as of ${asOf}` + (knownVersions.length ? ` (known versions: ${knownVersions.map((v) => `v${v.version} [${v.effectiveFrom}, ${v.effectiveTo ?? "open"})`).join("; ")})` : " (rule id unknown)"));
    this.ruleId = ruleId;
    this.asOf = asOf;
    this.knownVersions = knownVersions;
  }
  data() {
    return {
      ruleId: this.ruleId,
      asOf: this.asOf,
      knownVersions: this.knownVersions
    };
  }
};
var NotModeledError = class extends OpenTaxError {
  ruleId;
  reason;
  /** Where the answer lives, when the refusing node names it. */
  authority;
  constructor(ruleId, reason, authority) {
    const where = authority ? ` See ${authority.cite}: ${authority.url}.` : "";
    super("NOT_MODELED", `rule "${ruleId}" does not model this situation: ${reason} (refusing to guess)${where}`);
    this.ruleId = ruleId;
    this.reason = reason;
    if (authority)
      this.authority = authority;
  }
  data() {
    return {
      ruleId: this.ruleId,
      reason: this.reason,
      ...this.authority ? { authority: this.authority } : {}
    };
  }
};
var UnhandledEnumCaseError = class extends OpenTaxError {
  ruleId;
  value;
  constructor(ruleId, value) {
    super("UNHANDLED_ENUM_CASE", `rule "${ruleId}" has no case for value "${value}" \u2014 this input is not covered by the corpus (refusing to guess)`);
    this.ruleId = ruleId;
    this.value = value;
  }
  data() {
    return { ruleId: this.ruleId, value: this.value };
  }
};
var CorpusValidationError = class extends OpenTaxError {
  issues;
  constructor(issues) {
    super("CORPUS_INVALID", `corpus failed validation:
${issues.map((i) => `  - ${i}`).join("\n")}`);
    this.issues = issues;
  }
  data() {
    return { issues: this.issues };
  }
};
var FactValidationError = class extends OpenTaxError {
  constructor(message) {
    super("FACT_INVALID", message);
  }
};
var EngineError = class extends OpenTaxError {
  constructor(message) {
    super("ENGINE_ERROR", message);
  }
};

// ../core/dist/corpus.js
var ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
function loadCorpus(input) {
  const issues = [];
  const byId = /* @__PURE__ */ new Map();
  const factById = /* @__PURE__ */ new Map();
  const overriders = /* @__PURE__ */ new Map();
  for (const fact30 of input.facts) {
    if (factById.has(fact30.id))
      issues.push(`duplicate fact id "${fact30.id}"`);
    factById.set(fact30.id, fact30);
    if (fact30.type === "enum" && !fact30.enumValues?.length) {
      issues.push(`enum fact "${fact30.id}" must declare enumValues`);
    }
  }
  const seenVersions = /* @__PURE__ */ new Set();
  for (const rule34 of input.rules) {
    const key = `${rule34.id}@${rule34.version}`;
    if (seenVersions.has(key))
      issues.push(`duplicate rule version "${key}"`);
    seenVersions.add(key);
    if (!ISO_DATE.test(rule34.effectiveFrom)) {
      issues.push(`rule "${key}": invalid effectiveFrom "${rule34.effectiveFrom}"`);
    }
    if (rule34.effectiveTo !== void 0) {
      if (!ISO_DATE.test(rule34.effectiveTo)) {
        issues.push(`rule "${key}": invalid effectiveTo "${rule34.effectiveTo}"`);
      } else if (rule34.effectiveTo <= rule34.effectiveFrom) {
        issues.push(`rule "${key}": empty validity window`);
      }
    }
    const list = byId.get(rule34.id) ?? [];
    list.push(rule34);
    byId.set(rule34.id, list);
    if (rule34.overrides) {
      const list2 = overriders.get(rule34.overrides.ruleId) ?? [];
      list2.push(rule34);
      overriders.set(rule34.overrides.ruleId, list2);
      if (rule34.overrides.priority <= 0) {
        issues.push(`rule "${key}": override priority must be > 0 (base rule has implicit priority 0)`);
      }
      if (!rule34.applicability) {
        issues.push(`rule "${key}": an override must declare an applicability guard`);
      }
    }
    validateExpressions(rule34, byIdRefChecker(input), factById, issues);
  }
  for (const [id, versions] of byId) {
    const sorted = [...versions].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
    for (let i = 0; i + 1 < sorted.length; i++) {
      const cur = sorted[i];
      const next = sorted[i + 1];
      if (cur.effectiveTo === void 0 || next.effectiveFrom < cur.effectiveTo) {
        issues.push(`rule "${id}": overlapping validity windows (v${cur.version} and v${next.version})`);
      }
    }
  }
  for (const [targetId, list] of overriders) {
    const targets = byId.get(targetId);
    if (!targets) {
      issues.push(`override target "${targetId}" does not exist`);
      continue;
    }
    const targetType = targets[0].output.type;
    const prios = /* @__PURE__ */ new Map();
    for (const rule34 of list) {
      if (rule34.output.type !== targetType) {
        issues.push(`rule "${rule34.id}" overrides "${targetId}" but output type ${rule34.output.type} != ${targetType}`);
      }
      const p = rule34.overrides.priority;
      const existing = prios.get(p);
      if (existing !== void 0 && existing !== rule34.id) {
        issues.push(`rules "${existing}" and "${rule34.id}" both override "${targetId}" at priority ${p}`);
      }
      prios.set(p, rule34.id);
    }
  }
  if (issues.length > 0)
    throw new CorpusValidationError(issues);
  const ruleHashes = /* @__PURE__ */ new Map();
  for (const rule34 of input.rules) {
    ruleHashes.set(`${rule34.id}@${rule34.version}`, ruleHash(rule34));
  }
  return {
    name: input.name,
    version: input.version,
    rules: input.rules,
    facts: input.facts,
    merkleRoot: merkleRoot(input.rules, input.facts),
    ruleHashes,
    byId,
    factById,
    overriders
  };
}
function byIdRefChecker(input) {
  return new Set(input.rules.map((r) => r.id));
}
function validateExpressions(rule34, knownRuleIds, factById, issues) {
  const key = `${rule34.id}@${rule34.version}`;
  const exprs = [rule34.formula];
  if (rule34.applicability)
    exprs.push(rule34.applicability);
  for (const root of exprs) {
    walkExpr(root, (e) => {
      switch (e.kind) {
        case "add":
        case "min":
        case "max":
        case "and":
        case "or":
          if (e.args.length === 0) {
            issues.push(`rule "${key}": empty ${e.kind} expression`);
          }
          break;
        case "rule":
          if (!knownRuleIds.has(e.ruleId)) {
            issues.push(`rule "${key}" references unknown rule "${e.ruleId}"`);
          }
          break;
        case "fact":
          if (!factById.has(e.factId)) {
            issues.push(`rule "${key}" references unknown fact "${e.factId}"`);
          }
          break;
        case "param":
          if (!rule34.parameters || !(e.name in rule34.parameters)) {
            issues.push(`rule "${key}" references unknown parameter "${e.name}"`);
          }
          break;
        case "brackets": {
          if (e.table.length === 0) {
            issues.push(`rule "${key}": empty bracket table`);
            break;
          }
          if (e.table[0].threshold !== "0") {
            issues.push(`rule "${key}": first bracket threshold must be "0" (lower bounds)`);
          }
          for (let i = 0; i + 1 < e.table.length; i++) {
            if (BigInt(e.table[i].threshold) >= BigInt(e.table[i + 1].threshold)) {
              issues.push(`rule "${key}": bracket thresholds must be strictly ascending`);
              break;
            }
          }
          for (const row of e.table) {
            if (BigInt(row.rate.den) === 0n) {
              issues.push(`rule "${key}": bracket rate with zero denominator`);
            }
          }
          break;
        }
        default:
          break;
      }
    });
  }
}
function selectVersion(corpus, ruleId, asOf) {
  const versions = corpus.byId.get(ruleId) ?? [];
  const match = versions.find((r) => r.effectiveFrom <= asOf && (r.effectiveTo === void 0 || asOf < r.effectiveTo));
  if (!match) {
    throw new NoApplicableRuleError(ruleId, asOf, versions.map((v) => ({
      version: v.version,
      effectiveFrom: v.effectiveFrom,
      effectiveTo: v.effectiveTo
    })));
  }
  return match;
}
function selectOverriders(corpus, ruleId, asOf) {
  const list = corpus.overriders.get(ruleId) ?? [];
  return list.filter((r) => r.effectiveFrom <= asOf && (r.effectiveTo === void 0 || asOf < r.effectiveTo)).sort((a, b) => b.overrides.priority - a.overrides.priority);
}

// ../core/dist/proof.js
function artifactBody(artifact) {
  const { schemaVersion, engine, corpus, asOf, target, facts: facts2, assumptions, root } = artifact;
  return { schemaVersion, engine, corpus, asOf, target, facts: facts2, assumptions, root };
}
function computeArtifactHash(artifact) {
  return hashOf(artifactBody(artifact));
}

// ../core/dist/evaluate.js
var ENGINE = { name: "@invaro/opentax-core", version: "0.1.0" };
var POISON = /* @__PURE__ */ Symbol("missing-facts");
function evaluate(corpus, facts2, options) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(options.asOf)) {
    throw new FactValidationError(`invalid asOf date "${options.asOf}"`);
  }
  const resolved = /* @__PURE__ */ new Map();
  for (const [factId, tv] of Object.entries(facts2)) {
    const spec = corpus.factById.get(factId);
    if (!spec)
      throw new FactValidationError(`unknown fact "${factId}"`);
    const value2 = valueFromJSON(tv);
    if (value2.type !== spec.type) {
      throw new FactValidationError(`fact "${factId}" must be ${spec.type}, got ${value2.type}`);
    }
    if (value2.type === "enum" && spec.enumValues && !spec.enumValues.includes(value2.value)) {
      throw new FactValidationError(`fact "${factId}": "${value2.value}" is not one of ${spec.enumValues.join("|")}`);
    }
    if (value2.type === "money" || value2.type === "int") {
      const n = value2.type === "money" ? value2.cents : value2.value;
      if (spec.min !== void 0 && n < BigInt(spec.min)) {
        throw new FactValidationError(`fact "${factId}": ${n} is below the minimum ${spec.min}`);
      }
      if (spec.max !== void 0 && n > BigInt(spec.max)) {
        throw new FactValidationError(`fact "${factId}": ${n} is above the maximum ${spec.max}`);
      }
    }
    resolved.set(factId, value2);
  }
  const ctx = {
    corpus,
    facts: resolved,
    factsJSON: facts2,
    asOf: options.asOf,
    memo: /* @__PURE__ */ new Map(),
    visiting: [],
    assumptions: [],
    stubs: /* @__PURE__ */ new Map(),
    assumedFactIds: /* @__PURE__ */ new Set(),
    missing: /* @__PURE__ */ new Map(),
    factNodes: /* @__PURE__ */ new Map()
  };
  const { value, node } = evalRule(options.target, ctx);
  if (value === POISON || node === null) {
    throw new NeedsFactsError([...ctx.missing.values()]);
  }
  const body = {
    schemaVersion: "2",
    engine: { ...ENGINE },
    corpus: {
      name: corpus.name,
      version: corpus.version,
      merkleRoot: corpus.merkleRoot
    },
    asOf: options.asOf,
    target: options.target,
    facts: facts2,
    assumptions: ctx.assumptions,
    root: node
  };
  const proof = { ...body, artifactHash: computeArtifactHash(body) };
  return { value, proof };
}
function evalRule(ruleId, ctx) {
  const hit = ctx.memo.get(ruleId);
  if (hit) {
    if (hit.node && hit.node.children?.length) {
      let stub = ctx.stubs.get(ruleId);
      if (!stub) {
        const { children: _omit, ...rest } = hit.node;
        stub = rest;
        ctx.stubs.set(ruleId, stub);
      }
      return { value: hit.value, node: stub };
    }
    return hit;
  }
  if (ctx.visiting.includes(ruleId)) {
    throw new CycleError([...ctx.visiting, ruleId]);
  }
  ctx.visiting.push(ruleId);
  try {
    const base = selectVersion(ctx.corpus, ruleId, ctx.asOf);
    const overs = selectOverriders(ctx.corpus, ruleId, ctx.asOf);
    const children = [];
    const candidates = [];
    let winner = null;
    let poisoned = false;
    for (const cand of overs) {
      const guard = evalExpr(cand.applicability, cand, ctx, children);
      if (guard === POISON) {
        candidates.push(candidateEntry(cand, "unknown"));
        poisoned = true;
        break;
      }
      expectType(guard, "bool", cand, "applicability");
      if (guard.value) {
        candidates.push(candidateEntry(cand, true));
        winner = cand;
        break;
      }
      candidates.push(candidateEntry(cand, false));
    }
    if (!winner && !poisoned) {
      if (base.applicability) {
        const guard = evalExpr(base.applicability, base, ctx, children);
        if (guard === POISON) {
          candidates.push({ ...candidateEntry(base, "unknown"), priority: 0 });
          poisoned = true;
        } else {
          expectType(guard, "bool", base, "applicability");
          if (!guard.value) {
            throw new NoApplicableRuleError(ruleId, ctx.asOf, [
              {
                version: base.version,
                effectiveFrom: base.effectiveFrom,
                effectiveTo: base.effectiveTo
              }
            ]);
          }
          candidates.push({ ...candidateEntry(base, true), priority: 0 });
          winner = base;
        }
      } else {
        if (overs.length > 0) {
          candidates.push({ ...candidateEntry(base, true), priority: 0 });
        }
        winner = base;
      }
    }
    let value = POISON;
    if (winner) {
      value = evalExpr(winner.formula, winner, ctx, children);
    }
    if (value === POISON || winner === null) {
      const entry2 = { value: POISON, node: null };
      ctx.memo.set(ruleId, entry2);
      return entry2;
    }
    if (value.type !== winner.output.type) {
      throw new EngineError(`rule "${winner.id}" declares output ${winner.output.type} but produced ${value.type}`);
    }
    const inputs = {};
    for (const child of children) {
      const key = child.kind === "rule" ? child.ruleId : child.factId;
      inputs[key] = child.value;
    }
    const node = {
      kind: "rule",
      ruleId: winner.id,
      ruleVersion: winner.version,
      ruleHash: ctx.corpus.ruleHashes.get(`${winner.id}@${winner.version}`),
      title: winner.title,
      citation: winner.citation,
      ...winner.id !== ruleId ? { resolvedFrom: ruleId } : {},
      ...overs.length > 0 ? { candidatesConsidered: candidates } : {},
      inputs,
      value: valueToJSON(value),
      children
    };
    const entry = { value, node };
    ctx.memo.set(ruleId, entry);
    return entry;
  } finally {
    ctx.visiting.pop();
  }
}
function candidateEntry(rule34, applicable) {
  return {
    ruleId: rule34.id,
    version: rule34.version,
    priority: rule34.overrides?.priority ?? 0,
    applicable
  };
}
function evalExpr(expr, rule34, ctx, children) {
  switch (expr.kind) {
    case "money":
      return { type: "money", cents: parseCents(expr.cents) };
    case "int":
      return { type: "int", value: parseInt_(expr.value) };
    case "bool":
      return { type: "bool", value: expr.value };
    case "enum":
      return { type: "enum", value: expr.value };
    case "fact":
      return resolveFact(expr.factId, ctx, children);
    case "rule": {
      const { value, node } = evalRule(expr.ruleId, ctx);
      if (node && !children.includes(node))
        children.push(node);
      return value;
    }
    case "param": {
      const param = rule34.parameters?.[expr.name];
      if (!param) {
        throw new EngineError(`rule "${rule34.id}" has no parameter "${expr.name}"`);
      }
      return valueFromJSON({ type: param.type, value: param.value });
    }
    case "add": {
      const vals = evalAll(expr.args, rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      return numericFold(vals, rule34, "add", (acc, v) => acc + v);
    }
    case "sub": {
      const vals = evalAll([expr.left, expr.right], rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      return numericFold(vals, rule34, "sub", (acc, v) => acc - v);
    }
    case "mulRate": {
      const base = evalExpr(expr.base, rule34, ctx, children);
      if (base === POISON)
        return POISON;
      expectType(base, "money", rule34, "mulRate.base");
      const rate = {
        num: parseInt_(expr.rate.num),
        den: parseInt_(expr.rate.den)
      };
      return {
        type: "money",
        cents: mulRate(base.cents, rate, expr.round)
      };
    }
    case "mulInt": {
      const vals = evalAll([expr.base, expr.count], rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      const [base, count] = vals;
      expectType(base, "money", rule34, "mulInt.base");
      expectType(count, "int", rule34, "mulInt.count");
      return {
        type: "money",
        cents: base.cents * count.value
      };
    }
    case "min":
    case "max": {
      const vals = evalAll(expr.args, rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      const pick2 = expr.kind === "min" ? (a, b) => b < a ? b : a : (a, b) => b > a ? b : a;
      return numericFold(vals, rule34, expr.kind, pick2);
    }
    case "max0": {
      const v = evalExpr(expr.arg, rule34, ctx, children);
      if (v === POISON)
        return POISON;
      expectType(v, "money", rule34, "max0");
      return { type: "money", cents: max0(v.cents) };
    }
    case "clamp": {
      const vals = evalAll([expr.value, expr.lo, expr.hi], rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      const [v, lo, hi] = vals.map((x) => {
        expectType(x, "money", rule34, "clamp");
        return x.cents;
      });
      const clamped = v < lo ? lo : v > hi ? hi : v;
      return { type: "money", cents: clamped };
    }
    case "roundToDollar": {
      const v = evalExpr(expr.value, rule34, ctx, children);
      if (v === POISON)
        return POISON;
      expectType(v, "money", rule34, "roundToDollar");
      return {
        type: "money",
        cents: roundToDollar(v.cents, expr.mode)
      };
    }
    case "mulDiv": {
      const vals = evalAll([expr.a, expr.b, expr.c], rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      const [a, b, c12] = vals.map((x) => {
        expectType(x, "money", rule34, "mulDiv");
        return x.cents;
      });
      if (c12 === 0n) {
        throw new EngineError(`rule "${rule34.id}": mulDiv division by zero`);
      }
      return { type: "money", cents: divRound(a * b, c12, expr.round) };
    }
    case "unsupported":
      throw new NotModeledError(rule34.id, expr.reason, expr.authority);
    case "stepUnits": {
      const v = evalExpr(expr.value, rule34, ctx, children);
      if (v === POISON)
        return POISON;
      expectType(v, "money", rule34, "stepUnits");
      return {
        type: "int",
        value: stepUnits(v.cents, parseCents(expr.unitCents), expr.mode)
      };
    }
    case "cmp": {
      const vals = evalAll([expr.left, expr.right], rule34, ctx, children);
      if (vals === POISON)
        return POISON;
      const [l, r] = vals;
      if (l.type !== r.type) {
        throw new EngineError(`rule "${rule34.id}": cmp between ${l.type} and ${r.type}`);
      }
      if (expr.op === "eq" || expr.op === "ne") {
        const eq = canonicalScalar(l) === canonicalScalar(r);
        return { type: "bool", value: expr.op === "eq" ? eq : !eq };
      }
      const ln = numericOf(l, rule34, "cmp");
      const rn = numericOf(r, rule34, "cmp");
      const result = expr.op === "lt" ? ln < rn : expr.op === "le" ? ln <= rn : expr.op === "gt" ? ln > rn : ln >= rn;
      return { type: "bool", value: result };
    }
    case "and":
    case "or": {
      const decider = expr.kind === "and" ? false : true;
      let sawPoison = false;
      for (const arg of expr.args) {
        const v = evalExpr(arg, rule34, ctx, children);
        if (v === POISON) {
          sawPoison = true;
          continue;
        }
        expectType(v, "bool", rule34, expr.kind);
        if (v.value === decider) {
          return { type: "bool", value: decider };
        }
      }
      if (sawPoison)
        return POISON;
      return { type: "bool", value: !decider };
    }
    case "not": {
      const v = evalExpr(expr.arg, rule34, ctx, children);
      if (v === POISON)
        return POISON;
      expectType(v, "bool", rule34, "not");
      return { type: "bool", value: !v.value };
    }
    case "if": {
      const cond = evalExpr(expr.cond, rule34, ctx, children);
      if (cond === POISON)
        return POISON;
      expectType(cond, "bool", rule34, "if.cond");
      return evalExpr(cond.value ? expr.then : expr.else, rule34, ctx, children);
    }
    case "brackets": {
      const base = evalExpr(expr.base, rule34, ctx, children);
      if (base === POISON)
        return POISON;
      expectType(base, "money", rule34, "brackets.base");
      const amount = base.cents;
      const exact = expr.accumulate === "exact";
      let tax = 0n;
      let exactNum = 0n;
      let exactDen = 1n;
      for (let i = 0; i < expr.table.length; i++) {
        const lower = parseCents(expr.table[i].threshold);
        if (amount <= lower)
          break;
        const upper = i + 1 < expr.table.length ? parseCents(expr.table[i + 1].threshold) : amount;
        const span = (amount < upper ? amount : upper) - lower;
        const rate = {
          num: parseInt_(expr.table[i].rate.num),
          den: parseInt_(expr.table[i].rate.den)
        };
        if (exact) {
          if (rate.den === 0n)
            throw new RangeError("rate with zero denominator");
          exactNum = exactNum * rate.den + span * rate.num * exactDen;
          exactDen *= rate.den;
        } else {
          tax += mulRate(span, rate, "half-up");
        }
      }
      if (exact) {
        tax = divRound(exactNum, exactDen, "half-up");
      }
      return { type: "money", cents: tax };
    }
    case "match": {
      const on = evalExpr(expr.on, rule34, ctx, children);
      if (on === POISON)
        return POISON;
      expectType(on, "enum", rule34, "match.on");
      const tag = on.value;
      const found = expr.cases.find((c12) => c12.when === tag);
      if (found)
        return evalExpr(found.value, rule34, ctx, children);
      if (expr.else)
        return evalExpr(expr.else, rule34, ctx, children);
      throw new UnhandledEnumCaseError(rule34.id, tag);
    }
  }
}
function resolveFact(factId, ctx, children) {
  const spec = ctx.corpus.factById.get(factId);
  if (!spec)
    throw new EngineError(`unknown fact "${factId}"`);
  let node = ctx.factNodes.get(factId);
  if (!node) {
    const given = ctx.facts.get(factId);
    if (given !== void 0) {
      node = { kind: "fact", factId, value: valueToJSON(given) };
    } else if (spec.default !== void 0) {
      const value = valueFromJSON({ type: spec.type, value: spec.default.value });
      if (!ctx.assumedFactIds.has(factId)) {
        ctx.assumedFactIds.add(factId);
        ctx.assumptions.push({
          factId,
          value: valueToJSON(value),
          source: "default",
          rationale: spec.default.rationale
        });
      }
      ctx.facts.set(factId, value);
      node = { kind: "assumption", factId, value: valueToJSON(value) };
    } else {
      ctx.missing.set(factId, {
        factId,
        type: spec.type,
        enumValues: spec.enumValues,
        description: spec.description
      });
      return POISON;
    }
    ctx.factNodes.set(factId, node);
  }
  if (!children.includes(node))
    children.push(node);
  return ctx.facts.get(factId);
}
function evalAll(exprs, rule34, ctx, children) {
  const out = [];
  let poisoned = false;
  for (const e of exprs) {
    const v = evalExpr(e, rule34, ctx, children);
    if (v === POISON)
      poisoned = true;
    else
      out.push(v);
  }
  return poisoned ? POISON : out;
}
function numericFold(vals, rule34, op, fold) {
  if (vals.length === 0)
    throw new EngineError(`rule "${rule34.id}": empty ${op}`);
  const type = vals[0].type;
  if (type !== "money" && type !== "int") {
    throw new EngineError(`rule "${rule34.id}": ${op} over ${type}`);
  }
  let acc = numericOf(vals[0], rule34, op);
  for (const v of vals.slice(1)) {
    if (v.type !== type) {
      throw new EngineError(`rule "${rule34.id}": ${op} mixes ${type} and ${v.type}`);
    }
    acc = fold(acc, numericOf(v, rule34, op));
  }
  return type === "money" ? { type: "money", cents: acc } : { type: "int", value: acc };
}
function numericOf(v, rule34, op) {
  if (v.type === "money")
    return v.cents;
  if (v.type === "int")
    return v.value;
  throw new EngineError(`rule "${rule34.id}": ${op} expects money|int, got ${v.type}`);
}
function canonicalScalar(v) {
  switch (v.type) {
    case "money":
      return `m:${v.cents}`;
    case "int":
      return `i:${v.value}`;
    case "bool":
      return `b:${v.value}`;
    case "enum":
      return `e:${v.value}`;
  }
}
function expectType(v, type, rule34, where) {
  if (v.type !== type) {
    throw new EngineError(`rule "${rule34.id}": ${where} expects ${type}, got ${v.type}`);
  }
}
function coerceFacts(corpus, plain) {
  const out = {};
  for (const [factId, raw] of Object.entries(plain)) {
    const spec = corpus.factById.get(factId);
    if (!spec) {
      const known = [...corpus.factById.keys()].join(", ");
      throw new FactValidationError(`unknown fact "${factId}" (known facts: ${known})`);
    }
    switch (spec.type) {
      case "money": {
        if (typeof raw !== "string" && typeof raw !== "number") {
          throw new FactValidationError(`fact "${factId}" must be a dollar amount like 50000 or "1234.56"`);
        }
        try {
          out[factId] = { type: "money", value: parseDollars(raw).toString() };
        } catch (err) {
          throw new FactValidationError(`fact "${factId}": ${err.message}`);
        }
        break;
      }
      case "int": {
        let s;
        if (typeof raw === "string" && /^-?\d+$/.test(raw))
          s = raw;
        else if (typeof raw === "number" && Number.isSafeInteger(raw)) {
          s = String(raw);
        } else {
          throw new FactValidationError(`fact "${factId}" must be a whole number`);
        }
        out[factId] = { type: "int", value: s };
        break;
      }
      case "bool":
        if (typeof raw !== "boolean") {
          throw new FactValidationError(`fact "${factId}" must be true or false`);
        }
        out[factId] = { type: "bool", value: raw };
        break;
      case "enum":
        if (typeof raw !== "string") {
          throw new FactValidationError(`fact "${factId}" must be one of ${spec.enumValues?.join("|")}`);
        }
        out[factId] = { type: "enum", value: raw };
        break;
    }
  }
  return out;
}

// ../core/dist/verify.js
function verifyProof(artifact, corpus) {
  if (artifact?.schemaVersion !== "2" || typeof artifact.artifactHash !== "string" || typeof artifact.target !== "string" || typeof artifact.asOf !== "string" || typeof artifact.engine?.name !== "string" || typeof artifact.corpus?.merkleRoot !== "string" || typeof artifact.facts !== "object" || artifact.facts === null || !Array.isArray(artifact.assumptions) || artifact.root == null || typeof artifact.root !== "object") {
    return {
      ok: false,
      reason: "invalid-artifact",
      message: "artifact is missing required fields or has an unknown schema version"
    };
  }
  let recomputedHash;
  try {
    recomputedHash = computeArtifactHash(artifact);
  } catch (err) {
    return {
      ok: false,
      reason: "invalid-artifact",
      message: `artifact cannot be canonicalized: ${err instanceof Error ? err.message : String(err)}`
    };
  }
  if (recomputedHash !== artifact.artifactHash) {
    return {
      ok: false,
      reason: "artifact-hash-mismatch",
      message: "artifact content does not match its own hash \u2014 the file was altered",
      expected: artifact.artifactHash,
      actual: recomputedHash
    };
  }
  if (artifact.corpus.merkleRoot !== corpus.merkleRoot) {
    return {
      ok: false,
      reason: "corpus-mismatch",
      message: "proof was computed against a different corpus version (Merkle root mismatch)",
      expected: artifact.corpus.merkleRoot,
      actual: corpus.merkleRoot
    };
  }
  let recomputed;
  try {
    recomputed = evaluate(corpus, artifact.facts, {
      asOf: artifact.asOf,
      target: artifact.target
    });
  } catch (err) {
    return {
      ok: false,
      reason: "evaluation-error",
      message: `re-execution failed: ${err instanceof Error ? err.message : String(err)}`
    };
  }
  if (canonical(recomputed.proof.root) !== canonical(artifact.root)) {
    const path = findDivergence(artifact.root, recomputed.proof.root, "root");
    return {
      ok: false,
      reason: "divergence",
      message: `re-execution diverges from the recorded derivation at ${path ?? "root"}`,
      path: path ?? "root"
    };
  }
  if (canonical(recomputed.proof.assumptions) !== canonical(artifact.assumptions)) {
    return {
      ok: false,
      reason: "divergence",
      message: "re-execution produced different assumptions than recorded",
      path: "assumptions"
    };
  }
  return {
    ok: true,
    target: artifact.target,
    value: artifact.root.value.value,
    corpusMerkleRoot: corpus.merkleRoot
  };
}
function findDivergence(a, b, path) {
  if (canonical(a) === canonical(b))
    return null;
  const aKids = a.children ?? [];
  const bKids = b.children ?? [];
  const { children: _a, ...aSelf } = a;
  const { children: _b, ...bSelf } = b;
  if (canonical(aSelf) !== canonical(bSelf))
    return path;
  if (aKids.length !== bKids.length)
    return path;
  for (let i = 0; i < aKids.length; i++) {
    const label = aKids[i].ruleId ?? aKids[i].factId ?? String(i);
    const divergence = findDivergence(aKids[i], bKids[i], `${path}/${label}`);
    if (divergence)
      return divergence;
  }
  return path;
}

// ../corpus-ca-federal/dist/facts.js
var PROVINCES = [
  "AB",
  // Alberta
  "BC",
  // British Columbia
  "MB",
  // Manitoba
  "NB",
  // New Brunswick
  "NL",
  // Newfoundland and Labrador
  "NS",
  // Nova Scotia
  "NT",
  // Northwest Territories
  "NU",
  // Nunavut
  "ON",
  // Ontario
  "PE",
  // Prince Edward Island
  "QC",
  // Quebec
  "SK",
  // Saskatchewan
  "YT"
  // Yukon
];
var MARITAL_STATUSES = [
  "married",
  "common-law",
  "separated",
  "divorced",
  "widowed",
  "single"
];
var facts = [
  // ---- identity / status ----
  {
    id: "province",
    type: "enum",
    enumValues: [...PROVINCES],
    description: "Province or territory of residence on December 31 (ITA s. 2; Reg. 2601). One of the 13 CRA two-letter codes. Gates CWB provincial variants, the Quebec abatement, and future Form 428 composers."
    // no default — the engine must never guess the province of residence
  },
  {
    id: "maritalStatus",
    type: "enum",
    enumValues: [...MARITAL_STATUSES],
    description: "Marital status on December 31 (T1 page 1; 'common-law partner' per ITA s. 248(1)). One of: married, common-law, separated, divorced, widowed, single."
    // no default — the engine must never guess marital status
  },
  {
    id: "isAge65OrOlder",
    type: "bool",
    description: "Taxpayer was 65 or older at the end of the taxation year \u2014 gates the age amount (ITA s. 118(2)) and pension-income treatment.",
    default: {
      value: false,
      rationale: "Assumed under 65 absent contrary input"
    }
  },
  {
    id: "birthYear",
    type: "int",
    min: "1900",
    description: "Calendar year of birth \u2014 the exact-age input for rules whose age band the boolean age facts cannot express. Chief consumer is the CWB, but note s. 122.7(1) 'eligible individual' is NOT an age test alone: it means an individual (other than an 'ineligible individual') who was resident in Canada throughout the year and who was, at the end of the taxation year, ANY ONE of (a) 19 or older, (b) the cohabiting spouse or common-law partner of another individual, or (c) the parent of a child with whom the individual resides \u2014 so an 18-year-old parent, or one with a cohabiting partner, CAN qualify, but only if not an 'ineligible individual' under s. 122.7(1): a person described in para. 149(1)(a) or (b) at any time in the year, a full-time student at a designated educational institution for a total of more than 13 weeks in the year (except where they have an eligible dependant for the year), or a person confined to a prison or similar institution for at least 90 days in the year. Age alone must never be used to DENY the CWB. The age amount stays gated on isAge65OrOlder (s. 118(2)); this fact is consulted only where a rule names it."
    // no default — the engine must never guess the taxpayer's age
  },
  // ---- spouse ----
  {
    id: "spouseNetIncome",
    type: "money",
    min: "0",
    description: "Spouse's or common-law partner's net income (their line 23600), in dollars \u2014 drives the spousal amount (ITA s. 118(1)(a)) and credit transfers."
    // no default — guessing $0 would maximize the spousal amount; the
    // engine refuses when a spousal computation needs it and it is absent
  },
  {
    id: "spouseIsAge65OrOlder",
    type: "bool",
    description: "Spouse or common-law partner was 65 or older at the end of the taxation year \u2014 gates the spouse's own age amount (ITA s. 118(2)), which is one of the credits transferable to the taxpayer under s. 118.8 (Schedule 2; T1 line 32600).",
    default: {
      value: false,
      rationale: "Assumed spouse under 65 absent contrary input"
    }
  },
  // ---- dependants ----
  {
    id: "hasEligibleDependant",
    type: "bool",
    description: "Every condition of the amount for an eligible dependant is met (ITA para. 118(1)(b); T1 line 30400). The paragraph is conjunctive and this fact attests to ALL of it: the individual claims no para. 118(1)(a) spousal deduction for the year; AND at some time in the year (i) is either unmarried and not living common-law, or is married/common-law but neither supported nor lived with that spouse or partner and is not supported by them \u2014 note a taxpayer living with a high-income spouse computes a NIL spousal amount yet is still barred here; AND (ii) maintains a self-contained domestic establishment in which they live and actually supports there a person who is (A) resident in Canada except where that person is the individual's child, (B) wholly dependent for support, (C) related to the individual, and (D) except for a parent or grandparent, either under 18 or dependent by reason of mental or physical infirmity. ATTESTED \u2014 the corpus tests none of these limbs.",
    default: {
      value: false,
      rationale: "Assumed no eligible dependant claim absent contrary input"
    }
  },
  {
    id: "eligibleDependantNetIncome",
    type: "money",
    min: "0",
    description: "Income for the year of the person claimed as an eligible dependant \u2014 D.1 in the ITA para. 118(1)(b) formula 'D + D.01 - D.1', where D.1 'is the dependent person's income for the year', so it reduces the amount dollar for dollar. Statutory 'income for the year' is the s. 3 figure the dependant reports as net income (their line 23600). In dollars."
    // no default — guessing $0 would maximize the eligible-dependant amount;
    // the engine refuses when the para. 118(1)(b) computation needs it and it
    // is absent
  },
  {
    id: "numChildrenUnder7",
    type: "int",
    min: "0",
    description: "Number of ITA s. 63(3) 'eligible children' under 7 years of age at the end of the year \u2014 the $8,000 annual child care expense amount band (subpara. 63(3)(b)(i) of that definition). A child in respect of whom the s. 118.3 disability amount may be deducted goes in numChildrenWithDisabilityCert instead.",
    default: {
      value: "0",
      rationale: "Assumed no children under 7 absent contrary input"
    }
  },
  {
    id: "numOtherEligibleChildren",
    type: "int",
    min: "0",
    description: "Number of ITA s. 63(3) 'eligible children' who are neither under 7 at the end of the year nor eligible for the s. 118.3 disability amount \u2014 the $5,000 annual child care expense amount band (subpara. 63(3)(b)(ii)). An 'eligible child' of a taxpayer (s. 63(3)) must FIRST be (a) a child of the taxpayer or of the taxpayer's spouse or common-law partner, or (b) a child dependent on the taxpayer or that spouse or partner for support and whose income for the year does not exceed the amount determined for F in s. 118(1.1) \u2014 AND THEN satisfy (c) being under 16 at any time in the year, or (d) being dependent on the taxpayer or that spouse or partner and having a mental or physical infirmity. Limbs (a)/(b) are as necessary as (c)/(d).",
    default: {
      value: "0",
      rationale: "Assumed no other eligible children absent contrary input"
    }
  },
  {
    id: "numChildrenWithDisabilityCert",
    type: "int",
    min: "0",
    description: "Number of ITA s. 63(3) 'eligible children' in respect of whom an amount may be deducted under s. 118.3 \u2014 the $11,000 annual child care expense amount band (para. (a) of that definition). Counted here INSTEAD of in numChildrenUnder7 / numOtherEligibleChildren, never in both.",
    default: {
      value: "0",
      rationale: "Assumed no children eligible for the disability amount absent contrary input"
    }
  },
  {
    id: "numDependantsUnder19",
    type: "int",
    min: "0",
    description: "Number of ITA s. 122.7(1) 'eligible dependants' for the Canada Workers Benefit: children of the taxpayer who, at the end of the year, resided with the taxpayer, were under 19 years of age, and were not themselves CWB 'eligible individuals'. The s. 122.7(2) formula uses only whether this count is positive \u2014 it selects the with-spouse-or-dependant basic amount and phase-out threshold \u2014 but the count is carried for Schedule 6 and the milestone-2 benefit targets.",
    default: {
      value: "0",
      rationale: "Assumed no dependants under 19 absent contrary input"
    }
  },
  // ---- income ----
  {
    id: "employmentIncome",
    type: "money",
    min: "0",
    description: "Employment income (ITA s. 5; T4 box 14; T1 line 10100), in dollars."
    // no default — the engine must never guess income
  },
  {
    id: "selfEmploymentIncome",
    type: "money",
    min: "0",
    description: "Net self-employment income (ITA s. 9), in dollars \u2014 ONE bucket spanning T1 lines 13500 to 14300: business (13500), professional (13700), commission (13900), farming (14100) and fishing (14300). The T1 separates them because farming and fishing carry their own loss-restriction and averaging rules, none of which this corpus models; for the tax computed here the distinction makes no difference, and the sum is what Step 2 carries. Feeds Schedule 8 CPP on self-employment.",
    default: {
      value: "0",
      rationale: "Assumed no self-employment income absent contrary input"
    }
  },
  {
    id: "eligibleDividends",
    type: "money",
    min: "0",
    description: "ACTUAL amount of eligible dividends from taxable Canadian corporations (T5 box 24) \u2014 the corpus applies the 38% gross-up (ITA s. 82(1)(b)(ii)) and the 6/11 dividend tax credit (s. 121). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no eligible dividends absent contrary input"
    }
  },
  {
    id: "nonEligibleDividends",
    type: "money",
    min: "0",
    description: "ACTUAL amount of non-eligible (other than eligible) dividends (T5 box 10) \u2014 the corpus applies the 15% gross-up (ITA s. 82(1)(b)(i)) and the 9/13 dividend tax credit (s. 121). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no non-eligible dividends absent contrary input"
    }
  },
  {
    id: "interestIncome",
    type: "money",
    min: "0",
    description: "Interest income (ITA para. 12(1)(c)) and other investment income reported on T1 line 12100, in dollars. Para. 12(1)(c) covers interest only; the line's other components (e.g. foreign investment income, income from trusts) arise under other inclusion provisions and need their own citations when modelled.",
    default: {
      value: "0",
      rationale: "Assumed no interest income absent contrary input"
    }
  },
  {
    id: "capitalGains",
    type: "money",
    min: "0",
    description: "Net capital gains realized in the year BEFORE the inclusion rate (Schedule 3 total) \u2014 the corpus applies the 1/2 inclusion (ITA ss. 38\u201339; the 2024 proposed 2/3 increase was cancelled \u2014 inclusion stays 1/2 for TY2025). Losses out of scope for v1. In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no capital gains absent contrary input"
    }
  },
  {
    id: "taxablePensionIncome",
    type: "money",
    min: "0",
    description: "Taxable pension and superannuation income other than CPP/QPP and OAS (T1 line 11500, e.g. RPP/RRIF payments), in dollars. Gates the pension income amount (ITA s. 118(3)).",
    default: {
      value: "0",
      rationale: "Assumed no pension income absent contrary input"
    }
  },
  {
    id: "rrspWithdrawals",
    type: "money",
    min: "0",
    description: "Benefits received in the year out of or under registered retirement savings plans (ITA s. 146(8); T4RSP; T1 line 12900), in dollars. EXCLUDES Home Buyers' Plan and Lifelong Learning Plan withdrawals, which are 'excluded withdrawals' as defined in ss. 146.01(1)/146.02(1) and are not income under s. 146(8). Enter the GROSS amount before withholding: tax withheld at source is deemed by s. 153(3) to have been received by the taxpayer, so it forms part of the s. 146(8) income inclusion; the withholding is claimed separately as tax paid on account, not netted against this amount.",
    default: {
      value: "0",
      rationale: "Assumed no RRSP withdrawals absent contrary input"
    }
  },
  {
    id: "cppQppBenefits",
    type: "money",
    min: "0",
    description: "CPP or QPP benefits received (T4A(P); T1 line 11400), in dollars.",
    default: {
      value: "0",
      rationale: "Assumed no CPP/QPP benefits absent contrary input"
    }
  },
  {
    id: "oasBenefits",
    type: "money",
    min: "0",
    description: "Old Age Security pension received (T4A(OAS); T1 line 11300), in dollars. Subject to the OAS recovery tax (ITA Part I.2, s. 180.2).",
    default: {
      value: "0",
      rationale: "Assumed no OAS benefits absent contrary input"
    }
  },
  {
    id: "eiBenefits",
    type: "money",
    min: "0",
    description: "Employment Insurance and other benefits received (T4E; T1 line 11900), in dollars. Subject to the EI benefit repayment (clawback).",
    default: {
      value: "0",
      rationale: "Assumed no EI benefits absent contrary input"
    }
  },
  // ---- deductions ----
  {
    id: "rrspDeduction",
    type: "money",
    min: "0",
    description: "RRSP deduction claimed (ITA s. 146(5); T1 line 20800), in dollars. The s. 146(1) 'RRSP deduction limit' (contribution room) is ATTESTED by the input \u2014 the engine does not validate room in v1.",
    default: {
      value: "0",
      rationale: "Assumed no RRSP deduction absent contrary input"
    }
  },
  {
    id: "unionDues",
    type: "money",
    min: "0",
    description: "Annual union, professional, and like dues deductible under ITA para. 8(1)(i) \u2014 annual professional membership dues whose payment was necessary to maintain a professional status recognized by statute (subpara. (i)), annual trade-union dues (subparas. (iv)\u2013(v)), parity or advisory committee dues required under provincial law (subpara. (vi)), and professions-board dues (subpara. (vii)) \u2014 to the extent the taxpayer has not been reimbursed AND is not entitled to be reimbursed in respect thereof (closing words of para. 8(1)(i)) (T4 box 44 or receipts; T1 line 21200). In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no union or professional dues absent contrary input"
    }
  },
  {
    id: "childcareExpenses",
    type: "money",
    min: "0",
    description: "Child care expenses paid in the year for an eligible child (ITA s. 63; Form T778; T1 line 21400), in dollars. The corpus applies the para. 63(1)(e) ceiling \u2014 the lesser of 2/3 of earned income and the total of the annual child care expense amounts implied by the numChildrenUnder7 / numOtherEligibleChildren / numChildrenWithDisabilityCert counts \u2014 and the s. 63(2) rule that the lower-income supporting person normally makes the claim.",
    default: {
      value: "0",
      rationale: "Assumed no child care expenses absent contrary input"
    }
  },
  // ---- credit inputs ----
  {
    id: "tuitionFees",
    type: "money",
    min: "0",
    description: "Eligible tuition fees for the year (ITA s. 118.5; T2202; Schedule 11), in dollars. Carryforward/transfer mechanics deferred.",
    default: {
      value: "0",
      rationale: "Assumed no tuition fees absent contrary input"
    }
  },
  {
    id: "medicalExpenses",
    type: "money",
    min: "0",
    description: "Eligible medical expenses for any 12-month period ending in the year (ITA s. 118.2) \u2014 the corpus applies the lesser-of 3%-of-net-income / indexed-dollar floor. In dollars.",
    default: {
      value: "0",
      rationale: "Assumed no medical expenses absent contrary input"
    }
  },
  {
    id: "charitableDonations",
    type: "money",
    min: "0",
    description: "Total charitable donations to registered charities (ITA s. 118.1; Schedule 9), in dollars. The corpus applies the tiered credit (lowest-rate first $200 / 29% / 33% top-bracket tranche) and the 75%-of-net-income limit.",
    default: {
      value: "0",
      rationale: "Assumed no charitable donations absent contrary input"
    }
  },
  {
    id: "studentLoanInterest",
    type: "money",
    min: "0",
    description: "Interest paid on qualifying government student loans (ITA s. 118.62; T1 line 31900), in dollars.",
    default: {
      value: "0",
      rationale: "Assumed no student loan interest absent contrary input"
    }
  },
  {
    id: "hasDisabilityTaxCert",
    type: "bool",
    description: "A medical practitioner has certified in prescribed form (Form T2201) that the taxpayer has a severe and prolonged impairment in physical or mental functions meeting ITA para. 118.3(1)(a.2) or (a.3), and the certificate has been filed with the Minister (para. 118.3(1)(b)) \u2014 gates the disability amount (T1 line 31600) and the CWB disability supplement (s. 122.7(3), which requires that the individual 'may deduct an amount under subsection 118.3(1)'). NOT sufficient alone: para. 118.3(1)(c) is a third conjunctive condition \u2014 no amount in respect of remuneration for an attendant, or care in a nursing home, in respect of the individual may be included in a s. 118.2 deduction claimed by anyone (otherwise than because of para. 118.2(2)(b.1)). A rule granting either credit must also check that condition; medicalExpenses is an undifferentiated total that could contain such amounts.",
    default: {
      value: false,
      rationale: "Assumed no certified disability tax credit eligibility absent contrary input"
    }
  },
  // ---- payroll ----
  {
    id: "cppContributionsPaid",
    type: "money",
    min: "0",
    description: "Total employee CPP (or QPP) contributions withheld on employment income for the year (T4 boxes 16 + 16A, or 17 + 17A), in dollars. Schedule 8 splits this: the base contribution under CPP s. 8(1) supports the credit in ITA para. 118.7(b) (T1 line 30800), while the enhanced contributions under CPP ss. 8(1.1)/(1.2) are DEDUCTED under ITA para. 60(e.1) (T1 line 22215) rather than credited. Contributions on self-employment earnings are computed by the corpus from selfEmploymentIncome, not entered here.",
    default: {
      value: "0",
      rationale: "Assumed no CPP/QPP contributions withheld absent contrary input"
    }
  },
  {
    id: "eiPremiumsPaid",
    type: "money",
    min: "0",
    description: "Employee Employment Insurance premiums withheld on employment income for the year (T4 box 18; T1 line 31200), in dollars \u2014 the ITA para. 118.7(a) credit, which the statute caps at the maximum premiums payable by the individual for the year under the Employment Insurance Act. Quebec parental insurance plan premiums, credited separately under paras. 118.7(a.1)/(a.2), are not modelled in v1.",
    default: {
      value: "0",
      rationale: "Assumed no EI premiums withheld absent contrary input"
    }
  },
  // ---- conditional qualification: ASK, never assume (Jason, 2026-08-01) ----
  //
  // Each fact below exists because a rule turned on a condition the catalogue
  // could not see, and the rule was either refusing or approximating in
  // consequence. The standing instruction is to ask instead. Every one
  // defaults to the value that makes it a NON-question for a filer it does
  // not concern, so nobody is asked about a permanent establishment they do
  // not have.
  {
    id: "spouseIsEligibleIndividualForCwb",
    type: "bool",
    description: "The cohabiting spouse or common-law partner is themselves an 'eligible individual' for the Canada Workers Benefit \u2014 ITA s. 122.7(1) defines 'eligible spouse' as a person who was the individual's cohabiting spouse or common-law partner at year end AND who is an eligible individual in their own right (resident throughout the year, 19 or older or with a spouse/child, not a full-time student for more than 13 weeks without an eligible dependant, not confined to a prison for 90 days or more). Marital status alone does NOT establish this, and the corpus approximated it that way until 2026-08-01: a filer married to a full-time student, a non-resident, or someone incarcerated most of the year has NO eligible spouse and is priced as a single filer. Getting it wrong moves the CWB maximum, the phase-out base, and \u2014 in Quebec, where the four family categories are priced separately \u2014 the rate as well.",
    default: {
      value: false,
      rationale: "Assumed no eligible spouse absent contrary input \u2014 the s. 122.7(1) test is conjunctive and cannot be inferred from marital status"
    }
  },
  {
    id: "supportingPersonQualifyingWeeks",
    type: "int",
    min: "0",
    description: "Number of weeks in the year during which child care expenses were incurred and throughout which a supporting person of the child was, per ITA s. 63(2) element C: (A) a student in full-time attendance at a designated educational institution or secondary school in a program of at least 3 consecutive weeks requiring at least 10 hours per week; (B) certified in writing by a medical doctor or nurse practitioner as incapable of caring for children through mental or physical infirmity AND confined for at least 2 weeks to bed, a wheelchair, or as a patient in a hospital or similar institution, or as likely to be so incapable for a long, continuous and indefinite period; (C) confined to a prison or similar institution for at least 2 weeks; or (D) living separate and apart from the taxpayer at year end because of a breakdown of the marriage or common-law partnership. Reported on Form T778. Only relevant where the TAXPAYER has the higher income \u2014 s. 63(2) does not otherwise apply, so a lower-earning claimant is never asked.",
    default: {
      value: "0",
      rationale: "Assumed no weeks of supporting-person incapacity, schooling, confinement or separation absent contrary input"
    }
  },
  {
    id: "eiSpecialBenefits",
    type: "money",
    min: "0",
    description: "The portion of Employment Insurance benefits received that are SPECIAL benefits \u2014 sickness, maternity, parental, compassionate care and family caregiver benefits \u2014 in dollars. Employment Insurance Act s. 145(1)(a) excludes special benefits (and Part VII.1 benefits) from the base on which the benefit repayment is computed, so a claimant whose EI was entirely parental benefits repays nothing however high their income. This is a strict subset of eiBenefits and must not exceed it.",
    default: {
      value: "0",
      rationale: "Assumed no special benefits absent contrary input \u2014 the conservative direction, since special benefits REDUCE the repayment base"
    }
  },
  // ---- deferred federal features ----
  {
    id: "electedSplitPensionAmount",
    type: "money",
    min: "0",
    description: "The split-pension amount jointly elected with a spouse or common-law partner on Form T1032 (ITA s. 60.03), in dollars. Enter it POSITIVE. It is DEDUCTED by the pensioner (T1 line 21000) and INCLUDED by the transferee (line 11600) \u2014 so the same figure moves in opposite directions on the two returns, and `isPensionSplitTransferee` says which side this return is. s. 60.03 caps the election at 0.5 x eligible pension income x months married / months in the year; the corpus cannot verify the election against the OTHER return, so the amount is ATTESTED and only the 50% ceiling is enforced.",
    default: { value: "0", rationale: "Assumed no pension income split absent contrary input" }
  },
  {
    id: "isPensionSplitTransferee",
    type: "bool",
    description: "This return belongs to the pension TRANSFEREE \u2014 the spouse RECEIVING the split-pension amount, who includes it in income under ITA s. 56(1)(a.2) \u2014 rather than to the pensioner, who deducts it under s. 60(c). Without this the corpus cannot tell which side of the election it is looking at, and would move the money the wrong way.",
    default: { value: false, rationale: "Assumed this return is the pensioner's, who DEDUCTS the amount" }
  },
  {
    id: "movingExpenses",
    type: "money",
    min: "0",
    description: "Moving expenses paid for an eligible relocation (ITA s. 62), in dollars \u2014 T1 line 21900 via Form T1-M. s. 62(1)(c) caps the deduction at the income earned at the NEW work location, with the excess carried forward. Whether the relocation is 'eligible' \u2014 at least 40 km closer to the new work or school \u2014 is ATTESTED.",
    default: { value: "0", rationale: "Assumed no moving expenses absent contrary input" }
  },
  {
    id: "incomeAtNewWorkLocation",
    type: "money",
    min: "0",
    description: "Income from employment or business earned at the NEW work location after an eligible relocation, in dollars. ITA s. 62(1)(c)(i) limits the moving expense deduction to this amount; anything above it carries forward. Read only when movingExpenses is claimed.",
    default: { value: "0", rationale: "Not read unless moving expenses are claimed" }
  },
  {
    id: "minimumTaxCarryoverAvailable",
    type: "money",
    min: "0",
    description: "Unused additional tax from the alternative minimum tax of the SEVEN preceding taxation years, still available to deduct (ITA s. 120.2(1)(a)), in dollars \u2014 T1 line 40427. CRA tracks the balance; one tax year cannot reconstruct it, so it is ATTESTED. The s. 120.2(1)(b) cap \u2014 the excess of regular tax over this year's minimum amount \u2014 IS enforced, which is what stops a carryover being used to drop tax below the current year's floor.",
    default: { value: "0", rationale: "Assumed no minimum tax carryover available absent contrary input" }
  },
  {
    id: "nonCapitalLossesOtherYears",
    type: "money",
    min: "0",
    description: "Non-capital losses of other years claimed this year (ITA s. 111(1)(a)), in dollars, entered positive \u2014 T1 line 25200. Deductible in computing TAXABLE income against income from any source, unlike net capital losses. Carry-forward is 20 years and carry-back 3. The balance is ATTESTED; the corpus holds one year.",
    default: { value: "0", rationale: "Assumed no non-capital losses from other years absent contrary input" }
  },
  {
    id: "capitalGainsDeduction",
    type: "money",
    min: "0",
    description: "Capital gains deduction claimed under ITA s. 110.6 (the lifetime capital gains exemption), in dollars \u2014 T1 line 25400. Available on qualified small business corporation shares and qualified farm or fishing property. The LIFETIME limit is $1,250,000 of capital gains for 2025 dispositions, and the deduction is against the TAXABLE half. The lifetime balance is CRA-tracked and ATTESTED; the corpus enforces only that the claim cannot exceed the year's net taxable capital gains.",
    default: { value: "0", rationale: "Assumed no capital gains deduction claimed absent contrary input" }
  },
  {
    id: "foreignNonBusinessIncome",
    type: "money",
    min: "0",
    description: "Net foreign non-business income for the year, in dollars, on which non-business income tax was paid to a foreign country (ITA s. 126(1)). Included in total income as well \u2014 this fact identifies the PORTION that is foreign, for the credit's proportional limit.",
    default: { value: "0", rationale: "Assumed no foreign income absent contrary input" }
  },
  {
    id: "foreignNonBusinessTaxPaid",
    type: "money",
    min: "0",
    description: "Non-business income tax paid to a foreign country for the year, in dollars (ITA s. 126(1), (7)), net of any amount deductible under ss. 20(11) or 20(12) \u2014 T1 line 40500 via Form T2209.",
    default: { value: "0", rationale: "Assumed no foreign tax paid absent contrary input" }
  },
  {
    id: "advancedCwbReceived",
    type: "money",
    min: "0",
    description: "Advanced Canada Workers Benefit received during the year (ITA s. 122.72), in dollars \u2014 boxes 10 and 11 of all RC210 slips, reported at T1 line 41500. CRA pays up to half the prior year's CWB in advance, and the return reconciles: the ADVANCE is added back at line 41500 (increasing net federal tax) while the full year's entitlement is claimed at line 45300. So this is not a credit \u2014 it is the clawback half of a reconciliation, and omitting it UNDERSTATES net federal tax for anyone who received advances.",
    default: { value: "0", rationale: "Assumed no advanced CWB received absent contrary input" }
  },
  // ---- other refundable credits, T1 Step 6 ----
  {
    id: "eligibleEducatorSupplies",
    type: "money",
    min: "0",
    description: "Eligible supplies expense of an eligible educator for the year (ITA s. 122.9), in dollars \u2014 T1 line 46800. 'Teaching supplies' means consumable supplies and prescribed durable goods. The credit is 25% of the LEAST of $1,000 and this amount, so anything above $1,000 is wasted. Whether the claimant is an 'eligible educator' \u2014 employed in Canada as a teacher or early childhood educator and holding a valid provincial certificate \u2014 is ATTESTED, as is the s. 122.9(3) certificate from the employer.",
    default: { value: "0", rationale: "Assumed no eligible educator supplies absent contrary input" }
  },
  {
    id: "mhrtcQualifyingExpenditure",
    type: "money",
    min: "0",
    description: "Qualifying expenditure for a qualifying renovation that ended in the year, for the multigenerational home renovation tax credit (ITA s. 122.92), in dollars \u2014 T1 line 45355 via Schedule 12. The renovation must create a self-contained secondary unit for a qualifying individual (a senior or an adult eligible for the disability tax credit). The credit is the appropriate percentage of the least of $50,000 and this amount. Whether the renovation and the individual qualify is ATTESTED.",
    default: { value: "0", rationale: "Assumed no qualifying renovation absent contrary input" }
  },
  {
    id: "trainingAmountLimit",
    type: "money",
    min: "0",
    description: "The individual's Canada training credit limit for the year (ITA s. 122.91(2)), in dollars \u2014 a running balance CRA computes and reports on the notice of assessment. It accumulates $250 a year for those meeting the age and income conditions and is reduced by credits already claimed. The corpus holds one tax year and cannot reconstruct the balance, so it is ATTESTED; the s. 122.91(1) cap at 50% of eligible tuition IS enforced.",
    default: { value: "0", rationale: "Assumed no accumulated training credit limit absent contrary input" }
  },
  {
    id: "investmentTaxCreditRefund",
    type: "money",
    min: "0",
    description: "Refundable portion of the investment tax credit (ITA s. 127.1), in dollars \u2014 T1 line 45400, from Form T2038(IND). Attested: the underlying credit depends on qualified expenditures the corpus does not model.",
    default: { value: "0", rationale: "Assumed no refundable investment tax credit absent contrary input" }
  },
  {
    id: "partXII2TaxCredit",
    type: "money",
    min: "0",
    description: "Part XII.2 tax credit (ITA s. 210.2), in dollars \u2014 T1 line 45600, from box 38 of T3 slips and box 209 of T5013 slips. Attested from the slip.",
    default: { value: "0", rationale: "Assumed no Part XII.2 credit absent contrary input" }
  },
  {
    id: "employeeGstHstRebate",
    type: "money",
    min: "0",
    description: "Employee and partner GST/HST rebate (Excise Tax Act s. 253), in dollars \u2014 T1 line 45700, from Form GST370. Attested: it is computed on employment expenses under a different Act.",
    default: { value: "0", rationale: "Assumed no employee GST/HST rebate absent contrary input" }
  },
  {
    id: "journalismLabourTaxCredit",
    type: "money",
    min: "0",
    description: "Canadian journalism labour tax credit allocated to the individual (ITA s. 125.6), in dollars \u2014 T1 line 47555, from box 236 of T5013 slips. Attested from the slip.",
    default: { value: "0", rationale: "Assumed no journalism labour credit absent contrary input" }
  },
  {
    id: "fuelChargeProceedsToFarmers",
    type: "money",
    min: "0",
    description: "Return of fuel charge proceeds to farmers tax credit (ITA s. 127.42), in dollars \u2014 T1 line 47556, from Form T2043. Attested: it is a rate per dollar of eligible farming expenses, varying by province and year.",
    default: { value: "0", rationale: "Assumed no fuel charge proceeds credit absent contrary input" }
  },
  {
    id: "taxPaidByInstalments",
    type: "money",
    min: "0",
    description: "Tax paid by instalments during the year (ITA s. 156), in dollars \u2014 T1 line 47600. Attested: it is what the taxpayer actually remitted, which no computation can derive.",
    default: { value: "0", rationale: "Assumed no instalments paid absent contrary input" }
  },
  // ---- Canada Child Benefit (s. 122.6, 122.61) ----
  {
    id: "spouseWorkingIncome",
    type: "money",
    min: "0",
    description: "The eligible spouse's WORKING income for the Canada Workers Benefit (ITA s. 122.7(1)) \u2014 their employment and business income, Schedule 6 line 5 column 2 \u2014 in dollars. Distinct from spouseNetIncome, which is line 23600 and includes pensions, investment income and benefits. Both are needed: Schedule 6 line 14 picks the LOWER-earning spouse by comparing WORKING incomes, then exempts the lesser of that person's working income and their net income.",
    default: { value: "0", rationale: "Assumed no spousal working income absent contrary input" }
  },
  {
    id: "isYukonFirstNationsSettlementLandResident",
    type: "bool",
    description: "Citizen of a self-governing Yukon First Nation who resided on that First Nation's settlement land at the end of the year, and so may claim the Yukon First Nations income tax credit on Form YT432. NOTE: setting this REFUSES rather than computing \u2014 the credit abates both Yukon and federal tax under the self-government agreements, and this corpus models neither share.",
    default: { value: false, rationale: "Assumed not resident on Yukon settlement land absent contrary input" }
  },
  {
    id: "uccbIncome",
    type: "money",
    min: "0",
    description: "Universal child care benefit included in income under ITA s. 56(6), T1 line 11700, in dollars. TAXABLE, so it enters total income \u2014 but s. 122.6 'adjusted income' excludes it, which means it raises tax while NOT reducing the Canada Child Benefit, the GST/HST credit, the Canada Workers Benefit or the provincial low-income reductions. The UCCB was replaced by the CCB in 2016, so a 2025 amount here would be arrears or a reassessment.",
    default: { value: "0", rationale: "Assumed no universal child care benefit absent contrary input" }
  },
  {
    id: "rdspIncome",
    type: "money",
    min: "0",
    description: "Registered disability savings plan income included under ITA para. 56(1)(q.1), T1 line 12500, in dollars. Taxable, and excluded from s. 122.6 'adjusted income' on the same footing as the UCCB \u2014 so it raises tax without reducing the income-tested benefits.",
    default: { value: "0", rationale: "Assumed no RDSP income absent contrary input" }
  },
  {
    id: "politicalContributionsFederal",
    type: "money",
    min: "0",
    description: "Total contributions to a registered federal political party, a registered association or a candidate in a federal election, in dollars \u2014 T1 line 40900. The credit at line 41000 is computed from it: 75% of the first $400, 50% of the next $350 and 33.33% of the rest, capped at $650.",
    default: { value: "0", rationale: "Assumed no federal political contributions absent contrary input" }
  },
  {
    id: "provincialPoliticalContributionCredit",
    type: "money",
    min: "0",
    description: "The provincial or territorial political contribution TAX CREDIT from the filer's own Form 428 worksheet, in dollars \u2014 not the contributions themselves. ATTESTED because the tier thresholds and the maximum differ in every jurisdiction: the cap is $500 in BC, New Brunswick, PEI and the Northwest Territories, $650 in Saskatchewan and Yukon, $750 in Nova Scotia and $1,000 in Alberta and Manitoba. A Part C credit against tax, so it is worth its face value rather than the province's credit rate.",
    default: { value: "0", rationale: "Assumed no provincial political contributions absent contrary input" }
  },
  {
    id: "provincialLabourSponsoredCredit",
    type: "money",
    min: "0",
    description: "Labour-sponsored, venture capital, employee share ownership, stock savings or equivalent provincial investment TAX CREDIT claimed on Form 428, in dollars \u2014 Saskatchewan's T2C slip credit (maximum $875), Nova Scotia's Form NSLSV credit (maximum $2,000), BC's employee share ownership and venture capital credits, Manitoba's Form T1256-1 credit, and their equivalents elsewhere. ATTESTED: each rests on a slip or a provincial form that is not modelled here.",
    default: { value: "0", rationale: "Assumed no labour-sponsored or venture capital credit absent contrary input" }
  },
  {
    id: "provincialForeignTaxCredit",
    type: "money",
    min: "0",
    description: "Provincial or territorial foreign tax credit from Form T2036, in dollars. ATTESTED: T2036 apportions foreign non-business tax between the federal s. 126 credit and the province, and the provincial share depends on the federal credit already claimed, which makes it a form of its own rather than a parameter.",
    default: { value: "0", rationale: "Assumed no provincial foreign tax credit absent contrary input" }
  },
  {
    id: "provincialCaregiverAmount",
    type: "money",
    min: "0",
    description: "The provincial or territorial caregiver amount from the filer's own Form 428 worksheet, in dollars \u2014 Ontario line 58185, British Columbia line 58175, and line 58400 elsewhere. ATTESTED: every province computes it per dependant against that dependant's net income using its OWN base and maximum, none of which match the federal figures, and a per-dependant income list is not expressible here. Only one province's figure is ever needed, because a filer is resident in exactly one. Yukon takes the FEDERAL amounts instead and ignores this fact.",
    default: { value: "0", rationale: "Assumed no provincial caregiver amount absent contrary input" }
  },
  {
    id: "provincialInfirmDependantAmount",
    type: "money",
    min: "0",
    description: "Provincial or territorial amount for infirm dependants age 18 or older \u2014 Form 428 line 58200, in dollars. ATTESTED, per dependant, as for provincialCaregiverAmount. Ontario, British Columbia and Yukon have NO line 58200: Ontario and BC fold it into their single combined caregiver amount, and Yukon uses the federal lines, so the fact is ignored for those three.",
    default: { value: "0", rationale: "Assumed no infirm dependants 18 or older absent contrary input" }
  },
  {
    id: "provincialDisabilityTransferredAmount",
    type: "money",
    min: "0",
    description: "Disability amount transferred from a dependant on the provincial or territorial Form 428, line 58480, in dollars. ATTESTED: each province's worksheet uses its own base and supplement \u2014 Ontario $10,298 / $6,007, BC $9,699 / $5,659, Alberta $17,219 / $12,922 \u2014 so the federal figure cannot be reused. Every one of the twelve jurisdictions has this line.",
    default: { value: "0", rationale: "Assumed no disability amount transferred absent contrary input" }
  },
  {
    id: "provincialTuitionTransferredAmount",
    type: "money",
    min: "0",
    description: "Tuition amount transferred from a child or grandchild on the provincial or territorial Form 428, line 58600, in dollars. ATTESTED, as the federal equivalent is. NOTE: Ontario, Alberta and Saskatchewan have NO such line \u2014 their Forms 428 carry no tuition transfer from a child \u2014 so the fact is ignored for those three and claiming it there would be wrong.",
    default: { value: "0", rationale: "Assumed no tuition transferred from a child absent contrary input" }
  },
  {
    id: "provincialAmountsTransferredFromSpouse",
    type: "money",
    min: "0",
    description: "Amounts transferred from a spouse or common-law partner on the provincial or territorial Form 428, line 58640, via the province's Schedule (S2), in dollars. ATTESTED: the schedule works from the spouse's own return and uses provincial amounts throughout. Every one of the twelve jurisdictions has this line.",
    default: { value: "0", rationale: "Assumed no amounts transferred from a spouse absent contrary input" }
  },
  {
    id: "spouseIsDependentDueToInfirmity",
    type: "bool",
    description: "Spouse or common-law partner was dependent on the taxpayer by reason of MENTAL OR PHYSICAL INFIRMITY at any time in the year \u2014 element C of ITA para. 118(1)(a), worth an extra $2,687 in the line 30300 claim and opening the line 30425 Canada caregiver amount. Distinct from spouseHasDisabilityTaxCert: the caregiver test is dependency due to infirmity, which CRA may support with a medical practitioner's statement, not an approved Form T2201.",
    default: { value: false, rationale: "Assumed spouse not dependent by reason of infirmity absent contrary input" }
  },
  {
    id: "eligibleDependantIsInfirm",
    type: "bool",
    description: "The eligible dependant claimed at line 30400 was dependent on the taxpayer by reason of mental or physical infirmity \u2014 element D of ITA para. 118(1)(b), worth an extra $2,687 in the line 30400 claim.",
    default: { value: false, rationale: "Assumed eligible dependant not infirm absent contrary input" }
  },
  {
    id: "eligibleDependantIsAge18OrOlder",
    type: "bool",
    description: "The eligible dependant claimed at line 30400 was 18 or older at the end of the year. Gates the line 30425 Canada caregiver amount, which Schedule 5 allows for an eligible dependant only where they are 18 or older; a dependant under 18 gets $2,687 either in the line 30400 claim OR at line 30500, never both.",
    default: { value: false, rationale: "Assumed eligible dependant under 18 absent contrary input" }
  },
  {
    id: "numInfirmChildrenUnder18",
    type: "int",
    min: "0",
    description: "Number of the taxpayer's (or their spouse's) children UNDER 18 at the end of the year who, by reason of mental or physical infirmity, are likely to be dependent on others for significantly more assistance than children of the same age, for a long and continuous period of indefinite duration (ITA para. 118(1)(b.1)). T1 line 30500 claims $2,687 for each. Do NOT count a child already claimed at line 30400.",
    default: { value: "0", rationale: "Assumed no infirm children under 18 absent contrary input" }
  },
  {
    id: "canadaCaregiverAmountOtherDependants",
    type: "money",
    min: "0",
    description: "Total allowable Canada caregiver amount for infirm dependants 18 or older OTHER than a spouse or the eligible dependant claimed at line 30400 \u2014 T1 line 30450 via Schedule 5, in dollars. ATTESTED as a total rather than derived, because Schedule 5 computes it per dependant as the lesser of $8,601 and $28,798 minus THAT dependant's net income, and a per-dependant income list is not expressible in this fact catalogue. The single-dependant case is $8,601 where their net income is $20,197 or less.",
    default: { value: "0", rationale: "Assumed no other infirm dependants absent contrary input" }
  },
  {
    id: "disabilityAmountTransferredFromDependant",
    type: "money",
    min: "0",
    description: "Disability amount transferred from a dependant (ITA s. 118.3(2)), T1 line 31800, in dollars. ATTESTED: the Federal Worksheet computes it per dependant from a $10,138 base plus a $5,914 supplement for a dependant under 18, reduced by child care and attendant care expenses above $3,464 and by the dependant's own use of the credit, none of which is expressible here.",
    default: { value: "0", rationale: "Assumed no disability amount transferred absent contrary input" }
  },
  {
    id: "tuitionAmountTransferredFromChild",
    type: "money",
    min: "0",
    description: "Tuition amount transferred from a child or grandchild (ITA s. 118.9), T1 line 32400, in dollars. ATTESTED: it depends on the student's own return \u2014 the transfer is limited to $5,000 less the amount the student needs to reduce their own tax to nil.",
    default: { value: "0", rationale: "Assumed no tuition transferred from a child absent contrary input" }
  },
  {
    id: "amountsTransferredFromSpouse",
    type: "money",
    min: "0",
    description: "Amounts transferred from a spouse or common-law partner (ITA s. 118.8), T1 line 32600 via Schedule 2, in dollars. ATTESTED: Schedule 2 works from the spouse's own return \u2014 their unused age, pension, disability and tuition amounts after reducing their own tax to nil.",
    default: { value: "0", rationale: "Assumed no amounts transferred from a spouse absent contrary input" }
  },
  {
    id: "claimsHomeBuyersAmount",
    type: "bool",
    description: "Qualifies for the home buyers' amount (ITA s. 118.05) \u2014 acquired a qualifying home and neither the taxpayer nor their spouse lived in another owned home in the year or the four preceding years, OR the taxpayer is eligible for the disability tax credit and the home better suits their needs. T1 line 31270, a flat $10,000 claim.",
    default: { value: false, rationale: "Assumed no qualifying home purchase absent contrary input" }
  },
  {
    id: "homeAccessibilityExpenses",
    type: "money",
    min: "0",
    description: "Qualifying renovation expenditures for the home accessibility tax credit (ITA s. 118.041), T1 line 31285, in dollars. The claim is capped at $20,000 per eligible dwelling. Whether the individual and the renovation qualify is ATTESTED.",
    default: { value: "0", rationale: "Assumed no home accessibility expenses absent contrary input" }
  },
  {
    id: "adoptionExpenses",
    type: "money",
    min: "0",
    description: "The amount of eligible adoption expenses claimable for ALL eligible children, net of reimbursements and assistance \u2014 T1 line 31300, in dollars. Enter the figure CRA's line 31300 instruction asks for, which already has the per-child maximum applied: s. 118.01(2) caps the claim at $19,580 for EACH eligible child, not per return, and this catalogue cannot hold a per-child expense list. numAdoptedChildren then lets the engine enforce that cap as an upper bound.",
    default: { value: "0", rationale: "Assumed no adoption expenses absent contrary input" }
  },
  {
    id: "numAdoptedChildren",
    type: "int",
    min: "0",
    description: "Number of eligible children whose adoption period ENDED in the taxation year \u2014 the children the line 31300 claim covers. s. 118.01(2) applies its maximum per child, so this sets the ceiling on the claim. An eligible child is one under 18 when the adoption order is issued or recognized in Canada.",
    default: { value: "0", rationale: "Assumed no adoptions completed in the year absent contrary input" }
  },
  {
    id: "investmentTaxCreditNonRefundable",
    type: "money",
    min: "0",
    description: "Non-refundable investment tax credit, T1 line 41200 via Form T2038(IND), in dollars. ATTESTED as the credit itself: T2038 carries per-expenditure rates, an unused balance from prior years and a carryforward, none of which this corpus tracks. Distinct from investmentTaxCreditRefund, which is the REFUNDABLE portion at line 45400.",
    default: { value: "0", rationale: "Assumed no investment tax credit absent contrary input" }
  },
  {
    id: "labourSponsoredFundsTaxCredit",
    type: "money",
    min: "0",
    description: "Federal labour-sponsored funds tax credit, T1 line 41400, in dollars \u2014 the ALLOWABLE CREDIT, which is what the return asks for; line 41300 is the net cost of the shares and the T1 states no rate for converting one to the other. Available only for a provincially registered fund, the federally registered credit having been repealed.",
    default: { value: "0", rationale: "Assumed no labour-sponsored funds credit absent contrary input" }
  },
  {
    id: "netRentalIncome",
    type: "money",
    min: "0",
    description: "Net rental income after expenses, T1 line 12600 via Form T776, in dollars. The NET figure the form carries, not gross rents: T776 deducts mortgage interest, property tax, insurance, repairs and capital cost allowance, none of which this corpus models.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "limitedPartnershipIncome",
    type: "money",
    min: "0",
    description: "Net partnership income for a limited or non-active partner, T1 line 12200, in dollars. Active partners report through selfEmploymentIncome instead.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "supportPaymentsReceived",
    type: "money",
    min: "0",
    description: "TAXABLE support payments received, T1 line 12800, in dollars \u2014 the taxable portion only. Spousal support under a written agreement or court order is generally taxable; child support under any agreement made after April 1997 is NOT, and must be excluded here.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "fhsaIncome",
    type: "money",
    min: "0",
    description: "Taxable first home savings account income, T1 lines 12905 and 12906 combined, in dollars \u2014 withdrawals that were not qualifying withdrawals, per the T4FHSA slip.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "otherIncome",
    type: "money",
    min: "0",
    description: "Other income, T1 line 13000, in dollars \u2014 the catch-all for amounts with no line of their own, such as retiring allowances, death benefits above the exemption and certain lump sums.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "taxableScholarshipIncome",
    type: "money",
    min: "0",
    description: "TAXABLE scholarship, fellowship, bursary and artists' project grant income, T1 line 13010, in dollars \u2014 net of the s. 56(3) exemption, which fully exempts most post-secondary awards and which this corpus does not compute.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "registeredPensionPlanDeduction",
    type: "money",
    min: "0",
    description: "Registered pension plan contributions, T1 line 20700, in dollars \u2014 box 20 of the T4 slip.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "fhsaDeduction",
    type: "money",
    min: "0",
    description: "FHSA deduction, T1 line 20805 via Schedule 15, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "prppEmployerContributions",
    type: "money",
    min: "0",
    description: "Pooled registered pension plan employer contributions, T1 line 20810, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "disabilitySupportsDeduction",
    type: "money",
    min: "0",
    description: "Disability supports deduction, T1 line 21500 via Form T929, in dollars (ITA s. 64).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "carryingChargesAndInterest",
    type: "money",
    min: "0",
    description: "Carrying charges, interest expense and other investment expenses, T1 line 22100, in dollars \u2014 para. 20(1)(c) interest on money borrowed to earn income, and investment counsel fees.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "explorationAndDevelopmentExpenses",
    type: "money",
    min: "0",
    description: "Exploration and development expenses, T1 line 22400 via Form T1229, in dollars.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "otherEmploymentExpenses",
    type: "money",
    min: "0",
    description: "Other employment expenses, T1 line 22900 via Form T777, in dollars \u2014 requires a signed T2200 from the employer.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "clergyResidenceDeduction",
    type: "money",
    min: "0",
    description: "Clergy residence deduction, T1 line 23100 via Form T1223, in dollars (ITA para. 8(1)(c)).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "armedForcesAndPoliceDeduction",
    type: "money",
    min: "0",
    description: "Canadian Armed Forces personnel and police deduction, T1 line 24400, in dollars \u2014 box 43 of the T4 slip, for a high-risk or current moderate-risk international mission.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "securityOptionsDeductions",
    type: "money",
    min: "0",
    description: "Security options deductions, T1 line 24900, in dollars \u2014 paras. 110(1)(d), (d.1) and (d.01).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "limitedPartnershipLossesOtherYears",
    type: "money",
    min: "0",
    description: "Limited partnership losses of other years, T1 line 25100, in dollars (ITA subpara. 111(1)(e)).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "northernResidentsDeduction",
    type: "money",
    min: "0",
    description: "Northern residents deductions, T1 line 25500 via Form T2222, in dollars \u2014 the residency and travel deductions under s. 110.7.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "additionalDeductions",
    type: "money",
    min: "0",
    description: "Additional deductions, T1 line 25600, in dollars \u2014 the specify-your-own line: exempt foreign income under a treaty, vow of perpetual poverty, adult basic education tuition assistance and the like.",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "capitalGainsDeductionQualifyingTransfers",
    type: "money",
    min: "0",
    description: "Capital gains deduction for qualifying business transfers, T1 line 25395, in dollars (ITA s. 110.61, employee ownership trusts).",
    default: { value: "0", rationale: "Assumed nil absent contrary input" }
  },
  {
    id: "workersCompensationBenefits",
    type: "money",
    min: "0",
    description: "Workers' compensation benefits, box 10 of the T5007 slip \u2014 T1 line 14400, in dollars. Included in TOTAL income at line 14700 and deducted again at line 25000 in computing TAXABLE income, so it changes no tax directly. It does raise NET income at line 23600, which is what the Canada Child Benefit, the GST/HST credit, the Canada Workers Benefit, the OAS recovery tax, the medical expense floor and the provincial low-income reductions all measure on.",
    default: { value: "0", rationale: "Assumed no workers' compensation benefits absent contrary input" }
  },
  {
    id: "socialAssistancePayments",
    type: "money",
    min: "0",
    description: "Social assistance payments, T1 line 14500, in dollars. Treated exactly as workers' compensation is: into total income at line 14700, out again at line 25000, and counted in net income throughout.",
    default: { value: "0", rationale: "Assumed no social assistance payments absent contrary input" }
  },
  {
    id: "netFederalSupplements",
    type: "money",
    min: "0",
    description: "Net federal supplements \u2014 the Guaranteed Income Supplement and Allowance, box 21 of the T4A(OAS) slip \u2014 T1 line 14600, in dollars. Same treatment as lines 14400 and 14500, with one exception noted in the rule: where a filer reports line 14600 AND has more than $93,454 of the Federal Worksheet's line 9 amount, the line 25000 deduction is reduced. That combination is close to impossible, since the GIS is itself income-tested far below that.",
    default: { value: "0", rationale: "Assumed no net federal supplements absent contrary input" }
  },
  {
    id: "splitIncome",
    type: "money",
    min: "0",
    description: "SPLIT INCOME of a specified individual for the year (ITA s. 120.4(1)), in dollars \u2014 the amount Form T1206 carries to T1 line 40424 and to line 61510 of the provincial Form 428. ATTESTED, and it has to be: whether an amount is split income turns on 'specified individual', 'related business', 'excluded business', 'excluded shares', 'safe harbour capital return' and 'reasonable return', which are relational and factual tests about a private corporation and the taxpayer's contributions to it \u2014 none of them derivable from a return. Taxed at the HIGHEST individual percentage rather than at the graduated rates, which is the whole point of s. 120.4. DO NOT ALSO REPORT IT AS INCOME: para. 20(1)(ww) deducts split income in computing income, so it never reaches taxable income and is taxed only by s. 120.4(2). Entering the same dividends here AND in eligibleDividends or nonEligibleDividends taxes them twice.",
    default: { value: "0", rationale: "Assumed no split income absent contrary input" }
  },
  {
    id: "creditsAttributableToSplitIncome",
    type: "money",
    min: "0",
    description: "Element D of the ITA s. 120.4(3) floor, in dollars: the total of the s. 121 dividend tax credit and s. 126 foreign tax credit that can reasonably be considered to be in respect of an amount included in the split income. ATTESTED \u2014 the corpus knows the TOTAL dividend tax credit but not how much of the underlying dividend was split income, and that split is a fact about the payer corporation. Most split income IS non-eligible dividends from a private corporation, so this is usually the s. 121 credit on them.",
    default: { value: "0", rationale: "Assumed no credits attributable to split income absent contrary input" }
  },
  {
    id: "eiPremiumsPayableOnSelfEmployment",
    type: "money",
    min: "0",
    description: "Employment insurance premiums payable on self-employment and other eligible earnings \u2014 T1 line 42120 via Schedule 13, in dollars. ATTESTED: these arise only where the self-employed individual has ENTERED INTO AN AGREEMENT with the Canada Employment Insurance Commission to participate in EI special benefits, which is an election CRA tracks and no fact here can derive. Nil for the overwhelming majority of self-employed filers, who are not registered.",
    default: { value: "0", rationale: "Assumed not registered for EI special benefits absent contrary input" }
  },
  {
    id: "boardingSchoolOrOvernightCampExpenses",
    type: "money",
    min: "0",
    description: "The portion of childcareExpenses paid for a BOARDING SCHOOL or OVERNIGHT CAMP, in dollars \u2014 a subset of childcareExpenses, not an addition to it. ITA s. 63(1) caps this portion separately at the weekly periodic amount per child ($275, $200 or $125 by band) times the number of weeks, because a residential placement covers lodging as well as care.",
    default: { value: "0", rationale: "Assumed no boarding school or overnight camp expenses absent contrary input" }
  },
  {
    id: "boardingSchoolOrOvernightCampWeeks",
    type: "int",
    min: "0",
    description: "Number of weeks of boarding school or overnight camp attendance in the year. Multiplied by the per-child periodic amounts to cap the boarding-school portion of the s. 63(1) claim.",
    default: { value: "0", rationale: "Assumed no boarding school or camp weeks absent contrary input" }
  },
  {
    id: "isUnder18ForDisabilityAmount",
    type: "bool",
    description: "The taxpayer claiming the disability amount for themselves was UNDER 18 at 31 December. Adds a supplement to T1 line 31600 and to line 58440 of the provincial Form 428 \u2014 federally up to $5,914 on top of the $10,138 base, giving the $16,052 maximum the worksheet states. Nil for the ordinary adult claimant, which is why the base alone was modelled until 2026-08-03.",
    default: { value: false, rationale: "Assumed the disability claimant is 18 or older absent contrary input" }
  },
  {
    id: "childCareAndAttendantCareExpensesClaimed",
    type: "money",
    min: "0",
    description: "Total child care and attendant care expenses claimed for the disability claimant, by anyone \u2014 in dollars. Reduces the under-18 disability SUPPLEMENT dollar for dollar above a threshold ($3,464 federally), because the same costs cannot both fund a deduction and enlarge the credit. Only consulted where isUnder18ForDisabilityAmount is true.",
    default: { value: "0", rationale: "Assumed no child care or attendant care expenses claimed absent contrary input" }
  },
  {
    id: "medicalExpensesOtherDependants",
    type: "money",
    min: "0",
    description: "ALLOWABLE amount of medical expenses for other dependants \u2014 T1 line 33199 and line 58729 of the provincial Form 428 \u2014 in dollars. ATTESTED as the allowable figure the worksheet produces, not the raw expenses: the floor is applied per dependant against THAT dependant's own net income, and this catalogue cannot hold a per-dependant income list. Enter the provincial figure where it differs; the two worksheets use different ceilings.",
    default: { value: "0", rationale: "Assumed no medical expenses for other dependants absent contrary input" }
  },
  {
    id: "provincialOtherTaxCredits",
    type: "money",
    min: "0",
    description: "Any remaining provincial or territorial Part C tax credit from Form 428 that has no line of its own in this corpus, in dollars \u2014 a single attested total. The jurisdictions that still have one: Ontario's community food program donation credit for farmers; British Columbia's logging tax credit (Form FIN 542S/542P) and farmers' food donation credit; Saskatchewan's farm and small business capital gains credit (Form T1237); Nova Scotia's food bank tax credit for farmers; and Newfoundland's direct equity (T1272) and resort property investment (T1297) credits. All reduce provincial tax and none is refundable. NOT for the political contribution, labour-sponsored/venture capital, foreign tax or minimum tax carryover credits \u2014 those have their own facts or are computed, and entering them here would double-count.",
    default: { value: "0", rationale: "Assumed no other provincial tax credits absent contrary input" }
  },
  {
    id: "provincialForm479Credits",
    type: "money",
    min: "0",
    description: "Refundable provincial or territorial credits from Form 479, T1 line 47900, in dollars. ATTESTED: Form 479 is a separate return schedule per jurisdiction carrying credits this corpus does not model \u2014 Ontario's sales tax and energy credits via the OTB, BC's climate action credit, Saskatchewan's low-income credit and their equivalents. They are REFUNDABLE and paid alongside the assessment, so omitting them understates a refund.",
    default: { value: "0", rationale: "Assumed no Form 479 credits absent contrary input" }
  },
  {
    id: "currentYearLossesFromOfficeEmploymentBusinessOrProperty",
    type: "money",
    min: "0",
    description: "Total CURRENT-YEAR loss from an office, employment, business or property, entered as a POSITIVE number \u2014 ITA para. 3(d). Enter losses here rather than as negative income: para. 3(a) totals only the sources that produced income, and para. 3(d) then subtracts the losses, which is why every income fact in this catalogue carries min 0. Excludes an allowable business investment loss, which para. 3(d) lists separately and which the corpus deducts at line 21700 from businessInvestmentLosses. Excludes losses of OTHER years, which are s. 111 carryovers and belong to nonCapitalLossesOtherYears in Division C.",
    default: { value: "0", rationale: "Assumed no current-year losses absent contrary input" }
  },
  {
    id: "nonSpouseSupportingPersonNetIncome",
    type: "money",
    min: "0",
    description: "Net income of a s. 63(3) SUPPORTING PERSON who is not the taxpayer's spouse or common-law partner, in dollars \u2014 enter the LOWEST such person's income where there is more than one, since s. 63(2) turns on whether the taxpayer out-earns a supporting person. s. 63(3) defines a supporting person as someone other than the taxpayer who is (a) a parent of the child, (b) the taxpayer's spouse or common-law partner, or (c) an individual who deducted an amount under s. 118 for the child \u2014 provided they resided with the taxpayer at any time in the year or within 60 days after it. Limb (b) is covered by spouseNetIncome; this fact covers (a) and (c). Leave hasNonSpouseSupportingPerson false if there is none.",
    default: { value: "0", rationale: "Assumed no non-spouse supporting person absent contrary input" }
  },
  {
    id: "hasNonSpouseSupportingPerson",
    type: "bool",
    description: "A s. 63(3) supporting person other than a spouse or common-law partner resided with the taxpayer at some time in the year or within 60 days after \u2014 a co-resident parent of the child under limb (a), or someone who claimed the child under s. 118 under limb (c). Asked separately because income alone cannot distinguish 'no such person' from 'such a person with nil income', and the two give opposite answers under s. 63(2).",
    default: { value: false, rationale: "Assumed no non-spouse supporting person absent contrary input" }
  },
  {
    id: "unusedTuitionCarryforward",
    type: "money",
    min: "0",
    description: "Unused federal tuition amount carried forward from prior years, as shown on the latest notice of assessment \u2014 Schedule 11 line 9, in dollars. ATTESTED, like every CRA-tracked balance in this corpus: s. 118.61(1) accumulates it across every year the individual has filed. Held as an AMOUNT, not a credit, which is how CRA's Schedule 11 tracks it. Pre-2017 education and textbook amounts are already folded into the assessed figure.",
    default: { value: "0", rationale: "Assumed no unused tuition carried forward absent contrary input" }
  },
  {
    id: "volunteerFirefighterHours",
    type: "int",
    min: "0",
    description: "Hours of ELIGIBLE VOLUNTEER FIREFIGHTING SERVICES performed in the year (ITA s. 118.06(1)). Asked as HOURS rather than as a yes/no qualification because s. 118.06(2)(a) counts hours of firefighting and of search and rescue TOGETHER toward its 200-hour threshold \u2014 so 120 hours here plus 90 hours of search and rescue qualifies, and no pair of booleans can say that.",
    default: { value: "0", rationale: "Assumed no volunteer firefighting hours absent contrary input" }
  },
  {
    id: "searchAndRescueVolunteerHours",
    type: "int",
    min: "0",
    description: "Hours of ELIGIBLE SEARCH AND RESCUE VOLUNTEER SERVICES performed in the year (ITA s. 118.07(1)), for an organization that is a member of the Search and Rescue Volunteer Association of Canada, the Civil Air Search and Rescue Association or the Canadian Coast Guard Auxiliary, or is recognized by a provincial, municipal or public authority. Counted together with volunteerFirefighterHours against the 200-hour threshold.",
    default: { value: "0", rationale: "Assumed no search and rescue volunteer hours absent contrary input" }
  },
  {
    id: "spouseHasDisabilityTaxCert",
    type: "bool",
    description: "Spouse or common-law partner has an approved Form T2201 disability tax credit certificate. Asked separately from the taxpayer's own hasDisabilityTaxCert because Manitoba's Schedule MB428-A line 6 claims $2,752 for the spouse's disability specifically, on top of any claim for the taxpayer.",
    default: { value: false, rationale: "Assumed no spousal disability certificate absent contrary input" }
  },
  {
    id: "numDisabledDependantsOver18",
    type: "int",
    min: "0",
    description: "Number of dependants OTHER than the spouse or common-law partner, born in 2007 or earlier (i.e. 19 or older at the end of TY2025), who have an approved disability tax credit certificate. Manitoba's Schedule MB428-A line 8 claims $2,752 for each. Distinct from numChildrenWithDisabilityCert, which counts s. 63(3) eligible children for the child care expense bands.",
    default: { value: "0", rationale: "Assumed no disabled adult dependants absent contrary input" }
  },
  {
    id: "numDependentChildrenUnder19",
    type: "int",
    min: "0",
    description: "Number of dependent children who were UNDER 19 at the end of the taxation year. Saskatchewan's Form SK428 line 18 states the test as 'born in 2007 or later', which for TY2025 is exactly this: a child born in 2007 is 18 at the end of 2025, and one born in 2006 is 19. Asked rather than derived from the CCB counts, which are keyed to the benefit-year age bands (under 6, 6 to 17) and would silently exclude an 18-year-old.",
    default: { value: "0", rationale: "Assumed no dependent children absent contrary input" }
  },
  {
    id: "numCcbChildrenUnder6",
    type: "int",
    min: "0",
    description: "Number of QUALIFIED DEPENDANTS under 6 at the beginning of the benefit month (ITA s. 122.61(1), element E paragraph (a)). s. 122.6 'qualified dependant' means a person who is UNDER 18, resides with the individual, and of whom the individual is the parent who primarily fulfils the responsibility for care and upbringing. Note the age ceiling is 18 here and 19 for the GST credit's own 'qualified dependant' (s. 122.5(1)) \u2014 different definitions in different sections, so the counts are separate facts.",
    default: { value: "0", rationale: "Assumed no children under 6 absent contrary input" }
  },
  {
    id: "numCcbChildren6to17",
    type: "int",
    min: "0",
    description: "Number of QUALIFIED DEPENDANTS aged 6 to 17 at the beginning of the benefit month (ITA s. 122.61(1), element E paragraph (b)). Same s. 122.6 definition as the under-6 count; the two bands carry different maximum amounts.",
    default: { value: "0", rationale: "Assumed no children aged 6 to 17 absent contrary input" }
  },
  {
    id: "numCcbChildrenWithDisabilityCert",
    type: "int",
    min: "0",
    description: "Number of qualified dependants for whom an amount may be deducted under ITA s. 118.3 (the disability tax credit) \u2014 element N of the s. 122.61(1) formula, which drives the Child Disability Benefit. A subset of the two age counts, not additional to them.",
    default: { value: "0", rationale: "Assumed no children with a disability certificate absent contrary input" }
  },
  // ---- GST/HST credit (s. 122.5) ----
  {
    id: "hasGstcQualifiedRelation",
    type: "bool",
    description: "The individual had a QUALIFIED RELATION for the GST/HST credit \u2014 a cohabiting spouse or common-law partner at the BEGINNING OF THE SPECIFIED MONTH (ITA s. 122.5(1)). This is deliberately separate from `maritalStatus`, which is measured at December 31: a TY2025 return drives payments from July 2026 to April 2027, so a couple that separates in the intervening months has a spouse on the return and no qualified relation for some or all of the payments. Conflating the two would give the wrong credit.",
    default: {
      value: false,
      rationale: "Assumed no qualified relation absent contrary input \u2014 it is measured at a different date from marital status and cannot be inferred from it"
    }
  },
  {
    id: "numGstcQualifiedDependants",
    type: "int",
    min: "0",
    description: "Number of QUALIFIED DEPENDANTS for the GST/HST credit (ITA s. 122.5(1)): a person who at the beginning of the specified month is the individual's child or dependent for support, resides with the individual, is UNDER 19, is not an eligible individual in their own right, and is not a qualified relation of anyone. Separate from `numDependantsUnder19` \u2014 that fact serves the CWB's s. 122.7(1) 'eligible dependant', a different test \u2014 and separate again from the Canada Child Benefit's s. 122.6 'qualified dependant', which is under 18. Three age tests, three definitions; reusing one for another is a silent defect.",
    default: {
      value: "0",
      rationale: "Assumed no qualified dependants absent contrary input"
    }
  },
  {
    id: "isSharedCustodyParent",
    type: "bool",
    description: "The individual is a SHARED-CUSTODY PARENT (ITA s. 122.6, as applied by ss. 122.5(3.06) and 122.61(1.1)) in respect of one or more qualified dependants \u2014 the child resides with the individual and another parent on an approximately equal basis, and both would otherwise be eligible individuals. Where it applies the entitlement is halved: s. 122.5(3.06) computes 0.5 x (A + B).",
    default: {
      value: false,
      rationale: "Assumed sole custody absent contrary input"
    }
  },
  // ---- capital losses (s. 38(b)-(c), s. 3(b), s. 111(1)(b)) ----
  {
    id: "capitalLosses",
    type: "money",
    min: "0",
    description: "Capital losses realized in the year BEFORE the inclusion rate (Schedule 3), in dollars, entered as a POSITIVE number. ITA s. 38(b) makes the allowable capital loss 1/2 of the capital loss, mirroring s. 38(a) on the gain side. Under s. 3(b) allowable capital losses are netted against taxable capital gains of the SAME year and against nothing else \u2014 they do not reduce employment or business income. Any excess becomes a net capital loss under s. 111(1)(b), deductible only against capital gains of other years.",
    default: {
      value: "0",
      rationale: "Assumed no capital losses absent contrary input"
    }
  },
  {
    id: "netCapitalLossesOtherYears",
    type: "money",
    min: "0",
    description: "Net capital losses of OTHER years claimed this year (T1 line 25300), in dollars, entered as a positive number. ITA s. 111(1)(b) allows net capital losses of any preceding year and the three following years to be deducted in computing taxable income, and s. 111(1.1) limits the deduction to the net taxable capital gains of the year \u2014 a net capital loss cannot create or increase a loss against other income. The corpus does not track a loss balance across years, so the amount claimed is ATTESTED; the s. 111(1.1) cap is enforced.",
    default: {
      value: "0",
      rationale: "Assumed no net capital losses carried from other years absent contrary input"
    }
  },
  {
    id: "businessInvestmentLosses",
    type: "money",
    min: "0",
    description: "Business investment losses for the year BEFORE the inclusion rate (ITA s. 39(1)(c)), in dollars, entered as a positive number. s. 38(c) makes the allowable business investment loss 1/2 of it. An ABIL is treated differently from an ordinary capital loss and that difference is the reason this fact exists separately: s. 3(b)(ii) REMOVES ABILs from the allowable capital losses netted against gains, because s. 3(d) allows them against income from ANY source. Modelling that second limb needs the s. 3(d) loss chain, which this corpus does not have \u2014 so a return claiming an ABIL refuses rather than being netted as if it were an ordinary capital loss.",
    default: {
      value: "0",
      rationale: "Assumed no business investment losses absent contrary input"
    }
  },
  {
    id: "paidRegularEiBenefitsInPriorTenYears",
    type: "bool",
    description: "The claimant was paid REGULAR Employment Insurance benefits for at least one week in the ten years before the taxation year. Employment Insurance Act s. 145(2) exempts from the benefit repayment entirely any claimant paid regular benefits for LESS than one week in that period \u2014 a first-time claimant repays nothing however high their income. s. 145(3) excludes weeks beginning before 30 June 1996 from that count. Special benefits (sickness, maternity, parental, compassionate care) are not regular benefits and do not count toward the ten-year test.",
    default: {
      value: true,
      rationale: "Assumed a prior regular-benefit claim absent contrary input \u2014 the non-exempt case, so the repayment applies. Defaulting the other way would exempt every claimant and understate tax."
    }
  },
  {
    id: "pensionableEmploymentEarnings",
    type: "money",
    min: "0",
    description: "Pensionable employment earnings for CPP purposes (T4 box 26, or box 14 where box 26 is blank), in dollars. Needed only where the filer has BOTH employment and self-employment income: Schedule 8 apportions ONE set of ceilings \u2014 the year's maximum pensionable earnings and the second additional ceiling \u2014 across both, so self-employment contributions must be computed on the remaining room rather than from scratch. Without it the corpus cannot tell how much of the ceiling employment already consumed, which is why that case refused until 2026-08-01.",
    default: {
      value: "0",
      rationale: "Assumed no pensionable employment earnings absent contrary input (the employment-only and self-employment-only cases never need it)"
    }
  },
  {
    id: "hasPermanentEstablishmentOutsideProvince",
    type: "bool",
    description: "The filer had a permanent establishment (a business) outside their province or territory of residence at any time in the year, requiring income to be allocated across jurisdictions on Form T2203. ITA s. 120(2) prorates the refundable Quebec abatement by the ratio of income earned in the province to total income, and s. 120(4) defines 'income earned in the year in a province' by reference to prescribed rules (ITR Part XXVI). For a filer with no out-of-province establishment the ratio is 1 and the question never arises \u2014 which is the ordinary case, and why this defaults to false. The corpus assumed the ratio was ALWAYS 1 until 2026-08-01, which overstated the abatement for a Quebec resident carrying on business elsewhere.",
    default: {
      value: false,
      rationale: "Assumed all income earned in the province of residence absent contrary input \u2014 true for every filer without an out-of-province business"
    }
  },
  {
    id: "incomeEarnedInProvinceOfResidence",
    type: "money",
    min: "0",
    description: "Income earned in the province or territory of residence, in dollars, as allocated on Form T2203 under the ITR Part XXVI rules. Read ONLY where hasPermanentEstablishmentOutsideProvince is true; otherwise the whole of income is earned in the province of residence and this is ignored. Feeds the ITA s. 120(2) apportionment of the refundable Quebec abatement.",
    default: {
      value: "0",
      rationale: "Not read unless a permanent establishment outside the province of residence is reported"
    }
  },
  {
    id: "incomeTaxDeducted",
    type: "money",
    min: "0",
    description: "Total income tax deducted at source from all Canadian slips (T4 box 22 and equivalents), in dollars \u2014 T1 line 43700. Feeds total credits (line 48200) and therefore the refund (line 48400) or balance owing (line 48500). Not required for any tax computation: net federal tax, provincial tax and every credit are computed without it. Supply it only when asking what is actually owed or refunded.",
    default: {
      value: "0",
      rationale: "Assumed no tax deducted at source absent contrary input \u2014 a refund or balance-owing figure is only meaningful when this is supplied"
    }
  }
];

// ../corpus-ca-federal/dist/rules/amt.js
var fact = (factId) => ({ kind: "fact", factId });
var rule = (ruleId) => ({ kind: "rule", ruleId });
var ITA = "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.5.html";
var half = (arg) => ({
  kind: "mulRate",
  base: arg,
  rate: { num: "1", den: "2" },
  round: "half-up"
});
var amtRules = [
  {
    id: "ca.federal.basic_federal_tax_before_carryover",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic federal tax before the minimum tax carryover (line 42900 less 40427)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division E; CRA form 5006-R (2025) Step 5 Part C; CRA form T691 (2025) Part 2",
      section: "Division E",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-117.html",
      excerpt: 'Basic federal tax: Line 121 minus line 125 [line 121 being federal tax on taxable income plus tax on split income, and line 125 the total of line 35000 non-refundable credits, line 40425 dividend tax credit and line 40427 minimum tax carryover] (if negative, enter "0") [5006-R (2025) p. 7, line 126]'
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Line 42900 is a NAMED LINE this corpus previously had no rule for, even
    // though it was computing the same number inside net_tax. It is broken out
    // here because two things need it by name: T691 Part 2, and the Quebec
    // abatement, whose base ITA s. 120(4) defines in terms of it.
    //
    // Numerically identical to net_tax today, and that is a coincidence of
    // what is modelled rather than an identity: between line 42900 and line
    // 42000 sit the surtax on income earned outside Canada, the federal
    // foreign tax credit (line 40500), the recapture of investment tax credit,
    // the logging tax credit, the political contribution credit (41000), the
    // investment tax credit (41200) and the labour-sponsored funds credit
    // (41400). None has a fact, so all are nil. They will diverge as soon as
    // any one of them is modelled.
    //
    // Line 40427, the minimum tax carryover, is NOT subtracted here — that is
    // the point of this rule existing separately. s. 120.2(1)(b)(i) measures
    // the carryover against "the amount that, but for this section, would be
    // the individual\'s tax payable", so the carryover needs a figure computed
    // WITHOUT it. The statute breaks its own cycle and this follows, exactly
    // as s. 63(2) and s. 180.2(1) do elsewhere in this corpus.
    formula: {
      // THE s. 120.4(3) FLOOR IS APPLIED HERE, not bolted on afterwards.
      // "Notwithstanding any other provision of this Act, ... tax payable ...
      // shall not be less than (A + B) - (C + D)" — so the ordinary
      // credit-subtraction happens first and the floor then overrides it. Only
      // the disability, dividend and foreign tax credits attributable to the
      // split income survive against that portion; everything else is barred
      // from reducing it.
      //
      // Nil split income makes the floor nil, so an ordinary return is
      // untouched by the max().
      kind: "max",
      args: [
        rule("ca.federal.split_income_minimum_tax"),
        {
          kind: "max0",
          arg: {
            kind: "sub",
            // Line 40400 = line 119 plus line 120: tax on taxable income PLUS
            // the s. 120.4(2) tax on split income. TOSI is added BEFORE the
            // credits come off, exactly as the T1 orders it.
            left: {
              kind: "add",
              args: [rule("ca.federal.tax_before_credits"), rule("ca.federal.tax_on_split_income")]
            },
            right: {
              kind: "add",
              args: [
                rule("ca.federal.non_refundable_credits"),
                rule("ca.federal.donations_credit"),
                rule("ca.federal.topup_tax_credit"),
                rule("ca.federal.dividend_tax_credit")
              ]
            }
          }
        }
      ]
    }
  },
  {
    id: "ca.federal.basic_federal_tax",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Basic federal tax (line 42900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division E, s. 120.2; CRA form 5006-R (2025) Step 5 Part C",
      section: "Division E; s. 120.2",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.2.html",
      excerpt: 'Basic federal tax: Line 121 minus line 125 [line 125 being the total of line 35000 non-refundable credits, line 40425 dividend tax credit and line 40427 minimum tax carryover] (if negative, enter "0") [5006-R (2025) p. 7, line 126]'
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 42900 proper: the pre-carryover figure less the s. 120.2 carryover
    // applied at line 40427.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.basic_federal_tax_before_carryover"),
        right: rule("ca.federal.minimum_tax_carryover")
      }
    }
  },
  {
    id: "ca.federal.amt_adjusted_taxable_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted taxable income for minimum tax (T691 Part 1, line 93)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.52(1)",
      section: "s. 127.52(1)(d), (f), (j)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.52.html",
      excerpt: "an individual's adjusted taxable income for a taxation year is the amount that would be the individual's taxable income for the year \u2026 if it were computed on the assumption that \u2026 (d) \u2026 (i) the references to the fraction applicable to the individual for the year in each of paragraphs 38(a) and (b) and section 41 were read as a reference to \u201C1/1\u201D \u2026 (f) subsection 82(1) were read without reference to paragraph 82(1)(b) \u2026 (j) in computing the individual's income for the year, the individual deducted 1/2 of the amount deducted for the year under (i) paragraphs 8(1)(c) to (e), (g) to (l.2) and (p) to (t) \u2026 (iii) paragraphs 60(e), (e.1) and (g), (iv) subsections 62(1) and (2), (v) subsections 63(1) and (2.2), and (vi) section 64"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        rule("ca.federal.taxable_income"),
        // s. 127.52(1)(d)(i) — s. 38(a)'s "½" is read as "1/1". Expressed as
        // the difference between the whole gain and the half already in
        // taxable income, so it stays exact whatever rounding s. 38(a) applied.
        {
          kind: "sub",
          left: fact("capitalGains"),
          right: rule("ca.federal.taxable_capital_gains")
        },
        // s. 127.52(1)(j) — half of each restricted deduction comes back.
        // RRSP (s. 146(5)) is NOT in para. (j)'s list and stays fully deducted.
        half(rule("ca.federal.union_and_professional_dues")),
        half(rule("ca.federal.child_care_expenses")),
        half(rule("ca.federal.cpp_self_employment_deduction")),
        // s. 127.52(1)(f) — s. 82(1) read without para. (b) removes the
        // gross-up. Taking (grossed-up − actual) is the statute's own
        // subtraction and is EXACT; T691 lines 84-85 reach the same place with
        // rounded percentages (13.0435% and 27.5362%, being 0.15/1.15 and
        // 0.38/1.38), which is the form's arithmetic convenience, not the law.
        {
          kind: "sub",
          left: fact("eligibleDividends"),
          right: rule("ca.federal.taxable_eligible_dividends")
        },
        {
          kind: "sub",
          left: fact("nonEligibleDividends"),
          right: rule("ca.federal.taxable_non_eligible_dividends")
        }
      ]
    }
  },
  {
    id: "ca.federal.amt_basic_minimum_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic minimum tax credit (T691 Part 1, line 102)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.531",
      section: "s. 127.531",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.531.html",
      excerpt: "An individual's basic minimum tax credit for a taxation year is the total of all amounts each of which is (a) 1/2 of an amount deducted under any of subsections 118(1), (2), (3) and (10), sections 118.01 to 118.07, subsections 118.3(1), (2) and (3) and sections 118.5 to 118.9 in computing the individual's tax payable for the year under this Part; (b) 1/2 of the amount that was claimed under section 118.2 \u2026; (c) 4/5 of the amount that was claimed under section 118.1 \u2026; and (d) an amount deducted under section 119 or subsection 127(1) \u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Paras. (a) and (b) both give 1/2 — (a) for the s. 118 family and (b) for
    // medical under s. 118.2 — so the whole of line 33800 halves together.
    // Para. (c) gives 4/5 for gifts, matching T691 line 99's 80%.
    //
    // The TOP-UP TAX CREDIT (line 34990, new for 2025) is NOT here. s. 127.531
    // does not list it, and T691 line 98 draws on line 33800 specifically
    // rather than line 35000, which excludes it. Read from the form rather
    // than inferred: line 34990 sits between 34900 and 35000 on the return, so
    // an inattentive reading of "net non-refundable tax credits" would sweep it
    // in. Excluding it is the less generous reading and is what CRA prints.
    //
    // Para. (d) — the s. 119 former-resident credit and the s. 127(1) logging
    // tax credit — has no fact and is nil.
    formula: {
      kind: "add",
      args: [
        half(rule("ca.federal.non_refundable_credits")),
        {
          kind: "mulRate",
          base: rule("ca.federal.donations_credit"),
          rate: { num: "4", den: "5" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.amt_minimum_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Minimum amount (T691 Part 1, line 103)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.51",
      section: "s. 127.51",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.51.html",
      excerpt: "An individual's minimum amount for a taxation year is the amount determined by the formula A(B - C) - D where A is 20.5%; B is the individual's adjusted taxable income for the year determined under section 127.52; C is (a) the first dollar amount for the year referred to in paragraph 117(2)(d), in the case of an individual (other than a trust) or a qualified disability trust (as defined in subsection 122(3)); and (b) nil, in any other case; and D is the individual's basic minimum tax credit for the year determined under section 127.531."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Element C. NOT an independent constant — see the file header. This is
      // the s. 117(2)(d) first dollar amount, identical to the fourth bracket
      // threshold in rules/tax-brackets.ts. T691 line 94 confirms it.
      exemption: { value: "17788200", type: "money" }
    },
    // Element A, 20.5%, is the literal in the mulRate below rather than a
    // parameter: `mulRate` takes a RateLit, and RuleParameter carries only
    // money/int/bool/enum, so a rate cannot be a named parameter here.
    // Both floors are on the form: line 95 enters "0" if adjusted taxable
    // income is under the exemption ("If line 95 is '0', you are not subject
    // to alternative minimum tax"), and line 103 floors again after credits.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule("ca.federal.amt_adjusted_taxable_income"),
              right: { kind: "param", name: "exemption" }
            }
          },
          rate: { num: "41", den: "200" },
          round: "half-up"
        },
        right: rule("ca.federal.amt_basic_minimum_tax_credit")
      }
    }
  },
  {
    id: "ca.federal.amt_additional_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Additional tax under alternative minimum tax (T691 Part 5, line 11)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127.5; CRA form T691 (2025) Part 5",
      section: "s. 127.5",
      url: ITA,
      excerpt: "Notwithstanding any other provision of this Act but subject to subsection 120.4(3) and section 127.55, where the amount that, but for section 120, would be determined under Division E to be an individual's tax payable for a taxation year is less than the amount determined under paragraph (a) in respect of the individual for the year, the individual's tax payable under this Part for the year is the total of (a) the amount, if any, by which (i) the individual's minimum amount for the year determined under section 127.51 exceeds (ii) the individual's special foreign tax credit determined under section 127.54 for the year, and (b) the amount, if any, required by section 120 to be added to the individual's tax otherwise payable under this Part for the year."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // s. 127.5 REPLACES the ordinary computation rather than adding to it. The
    // amount by which it does so is what line 42000 needs, so this rule states
    // the excess: nil unless the minimum amount exceeds regular tax, which is
    // the whole of the "AMT is a floor" behaviour in one expression.
    //
    // T691 Part 5 measures against Part 3 line 15 (regular NET federal tax,
    // after the political, investment and labour-sponsored credits) while Part
    // 6 line 5 measures against Part 2 line 7 (basic federal tax, before them).
    // Those three credits have no fact here, so both readings give basic
    // federal tax and the asymmetry cannot bite. Recorded because it WILL bite
    // once any of the three is modelled.
    //
    // The special foreign tax credit (s. 127.54) is nil — no fact.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule("ca.federal.amt_minimum_amount"),
        right: rule("ca.federal.basic_federal_tax")
      }
    }
  },
  {
    id: "ca.federal.tax_otherwise_payable",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Tax otherwise payable \u2014 the Quebec abatement base (s. 120(4); T691 Part 6, line 7)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120(4); CRA form T691 (2025) Part 6, footnote 14",
      section: "s. 120(4)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.html",
      excerpt: "tax otherwise payable under this Part by an individual for a taxation year means the total of (a) the greater of (i) the individual's minimum amount for the year determined under section 127.51, and (ii) the amount that, but for this section, would be the individual's tax payable under this Part for the year if this Part were read without reference to (A) subsection 117(2.1), section 119, subsection 120.4(2) and sections 126, 127, 127.4 and 127.41 \u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // This is the rule the Quebec abatement was waiting on. s. 120(2) computes
    // the abatement as a proportion of "tax otherwise payable", and s. 120(4)
    // defines that as the GREATER of the s. 127.51 minimum amount and regular
    // tax — so the abatement could not be computed until AMT could be.
    //
    // CRA states the same thing operationally at T691 Part 6 footnote 14: "Use
    // the amount on line 7 as your basic federal tax (instead of line 42900 of
    // your return) when you calculate any refundable Quebec or Yukon First
    // Nations abatement." Part 6 line 7 is precisely this maximum.
    //
    // Para. (b) of the definition applies only to a "specified individual" and
    // concerns split income under s. 120.4 (Form T1206). No fact expresses
    // split income, so it is nil.
    //
    // The para. (a)(ii) exclusions (ss. 119, 126, 127, 127.4, 127.41 and
    // s. 117(2.1)) are all unmodelled and nil, so regular tax as computed here
    // already satisfies "read without reference to" them.
    formula: {
      kind: "max",
      args: [rule("ca.federal.basic_federal_tax"), rule("ca.federal.amt_minimum_amount")]
    }
  }
];

// ../corpus-ca-federal/dist/rules/capital-gains.js
var fact2 = (factId) => ({ kind: "fact", factId });
var rule2 = (ruleId) => ({ kind: "rule", ruleId });
var capitalGainsRules = [
  {
    id: "ca.federal.taxable_capital_gains",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable capital gains \u2014 one half of capital gains (line 12700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 38(a)",
      section: "s. 38(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt: "\u2026subject to paragraphs (a.1) to (a.3), a taxpayer's taxable capital gain for a taxation year from the disposition of any property is \xBD of the taxpayer's capital gain for the year from the disposition of the property"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // No guard against a NEGATIVE input is needed here, and one was briefly
    // added before this was checked: the `capitalGains` fact carries min "0",
    // so a loss is rejected by fact validation with a clear message before any
    // rule runs. That is the better place for it — the constraint is visible
    // in the fact catalogue rather than buried in a formula, and it applies to
    // every rule reading the fact rather than only this one.
    formula: {
      kind: "mulRate",
      base: fact2("capitalGains"),
      rate: { num: "1", den: "2" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.allowable_capital_losses",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Allowable capital losses \u2014 one half of capital losses (s. 38(b))",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 38(b)",
      section: "para. 38(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt: "a taxpayer's allowable capital loss for a taxation year from the disposition of any property is 1/2 of the taxpayer's capital loss for the year from the disposition of that property"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The mirror of s. 38(a). The `capitalLosses` fact is entered POSITIVE and
    // this rule keeps it positive — it is subtracted where the statute says to
    // subtract it, never added as a negative.
    formula: {
      kind: "mulRate",
      base: fact2("capitalLosses"),
      rate: { num: "1", den: "2" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.net_taxable_capital_gains",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Net taxable capital gains (s. 3(b), line 12700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 3(b)",
      section: "para. 3(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt: "determine the amount, if any, by which (i) the total of (A) all of the taxpayer's taxable capital gains for the year from dispositions of property other than listed personal property, and (B) the taxpayer's taxable net gain for the year from dispositions of listed personal property, exceeds (ii) the amount, if any, by which the taxpayer's allowable capital losses for the year from dispositions of property other than listed personal property exceed the taxpayer's allowable business investment losses for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THE STRUCTURE MATTERS, and it is easy to flatten into something wrong.
    // s. 3(b) is "the amount, if any, by which (i) exceeds (ii)" — so the
    // result FLOORS AT NIL. An excess of losses over gains does not reduce
    // employment or business income; it becomes a net capital loss under
    // s. 111(1)(b), usable only against capital gains of other years. That is
    // the single most important property here, and it is why a naive
    // "gains minus losses" would be wrong.
    //
    // Element (ii) is itself a difference: allowable capital losses LESS
    // allowable business investment losses. ABILs come out of the netting
    // because s. 3(d) allows them against income from ANY source — see the
    // ABIL guard below, which refuses rather than modelling half of that.
    //
    // Listed personal property (s. 41) has its own separate netting rule and
    // no fact expresses it, so limb (i)(B) is nil.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule2("ca.federal.taxable_capital_gains"),
        right: {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule2("ca.federal.allowable_capital_losses"),
            right: {
              kind: "mulRate",
              base: fact2("businessInvestmentLosses"),
              rate: { num: "1", den: "2" },
              round: "half-up"
            }
          }
        }
      }
    }
  },
  {
    id: "ca.federal.allowable_business_investment_loss",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Allowable business investment loss (s. 38(c), line 21700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 38(c), 39(1)(c), 3(d); CRA form 5006-R (2025) Step 3 line 21700",
      section: "paras. 38(c), 3(d)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-38.html",
      excerpt: "a taxpayer's allowable business investment loss for a taxation year from the disposition of any property is 1/2 of the taxpayer's business investment loss for the year from the disposition of that property"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THIS REFUSED UNTIL 2026-08-03, and the refusal rested on a mistake about
    // where the deduction lives rather than about the law.
    //
    // An ABIL has two effects. s. 3(b)(ii) keeps it OUT of the allowable
    // capital losses netted against gains — which this file already does, by
    // reading a separate `capitalLosses` fact — precisely BECAUSE s. 3(d) then
    // allows it against income from ANY source. The old note said the second
    // effect needed "the s. 3(d) loss chain", meaning a general model of
    // losses from an office, employment, business or property, and refused
    // for want of it.
    //
    // It does not. CRA gives the ABIL its s. 3(d) effect as an ORDINARY
    // DEDUCTION at line 21700, in Step 3 alongside RRSP contributions and
    // moving expenses, inside the line 23300 total. Nothing else about s. 3(d)
    // has to exist for that to be right. A general loss chain is still absent
    // and is still a real gap — a filer with a business LOSS cannot be
    // modelled — but it was never what this rule needed.
    //
    // What remains ATTESTED is whether the loss qualifies at all: s. 39(1)(c)
    // requires a disposition of shares or debt of a small business
    // corporation, and s. 39(9) reduces the loss by capital gains deductions
    // claimed in earlier years. Neither is derivable here.
    formula: {
      kind: "mulRate",
      base: fact2("businessInvestmentLosses"),
      rate: { num: "1", den: "2" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.net_capital_losses",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net capital losses of other years (Division C, line 25300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 111(1)(b), 111(1.1)(a)",
      section: "paras. 111(1)(b), 111(1.1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-111.html",
      excerpt: "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable \u2026 (b) net capital losses for taxation years preceding and the three taxation years immediately following the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // This REFUSED until 2026-08-01. It is a DIVISION C deduction — it reduces
    // taxable income, not net income — and s. 111(1.1) caps it at the net
    // taxable capital gains of the year, so a carried-forward loss can never
    // create or deepen a loss against other income.
    //
    // The BALANCE is attested: the corpus holds one tax year and cannot verify
    // that a claimed carryforward exists or that it has not been used already.
    // The cap is enforced; the pool is taken on trust, and said so.
    formula: {
      kind: "min",
      args: [
        fact2("netCapitalLossesOtherYears"),
        rule2("ca.federal.net_taxable_capital_gains")
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/ccb.js
var fact3 = (factId) => ({ kind: "fact", factId });
var rule3 = (ruleId) => ({ kind: "rule", ruleId });
var money = (cents2) => ({ kind: "money", cents: cents2 });
var c = (dollars) => String(BigInt(dollars) * 100n);
var CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 122.6, 122.61",
  section: "s. 122.61(1)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.61.html"
};
var TOTAL_CHILDREN = {
  kind: "add",
  args: [fact3("numCcbChildrenUnder6"), fact3("numCcbChildren6to17")]
};
var countIs = (n) => ({
  kind: "cmp",
  op: "eq",
  left: TOTAL_CHILDREN,
  right: { kind: "int", value: String(n) }
});
var at = (base, rate) => ({
  kind: "mulRate",
  base,
  rate,
  round: "half-up"
});
function byCount(one, two, three, four) {
  return {
    kind: "if",
    cond: countIs(1),
    then: one,
    else: {
      kind: "if",
      cond: countIs(2),
      then: two,
      else: { kind: "if", cond: countIs(3), then: three, else: four }
    }
  };
}
var ccbRules = [
  {
    id: "ca.federal.ccb_adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income for the CCB (s. 122.6)",
    citation: {
      ...CITE,
      section: "s. 122.6",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt: "adjusted income, of an individual for a taxation year, means the total of all amounts each of which would be the income for the year of the individual or of the person who was the individual's cohabiting spouse or common-law partner at the end of the year if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21), or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // NOT the same as the GST credit's adjusted income, though the adjustment
    // list is identical. s. 122.6 takes the cohabiting spouse AT THE END OF THE
    // TAXATION YEAR; s. 122.5(1) takes the qualified relation at the beginning
    // of the specified month, up to sixteen months later. A couple that
    // separates in between gets different bases for the two benefits from the
    // same return, which is why these are two rules and not one.
    //
    // Same stated approximation as rules/cwb.ts: none of the four excluded
    // items is modelled or expressible, so net income is an exact proxy.
    formula: {
      kind: "add",
      args: [
        rule3("ca.federal.adjusted_income_for_benefits"),
        {
          kind: "if",
          cond: {
            kind: "or",
            args: [
              { kind: "cmp", op: "eq", left: fact3("maritalStatus"), right: { kind: "enum", value: "married" } },
              { kind: "cmp", op: "eq", left: fact3("maritalStatus"), right: { kind: "enum", value: "common-law" } }
            ]
          },
          then: fact3("spouseNetIncome"),
          else: money("0")
        }
      ]
    }
  },
  {
    id: "ca.federal.ccb_base_benefit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, element E (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt: "\u2026E is the total of (a) the product obtained by multiplying $6,400 by the number of qualified dependants in respect of whom the person was an eligible individual at the beginning of the month and who have not attained the age of six years at the beginning of the month, and (b) the product obtained by multiplying $5,400 by the number of qualified dependants \u2026 other than those described in paragraph (a) \u2026 [2016-base amounts; s. 122.61(5) indexes them, and the benefit-year 2026 figures are $8,157 and $6,883]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // INDEXED amounts for benefit year July 2026 - June 2027, whose base
      // taxation year is 2025. From CRA's indexation page, pinned in
      // docs/parameters/ccb-gstc-benefit-years.json. The statute's own $6,400
      // and $5,400 are 2016-base and must never be used as current.
      maxUnder6: { value: c(8157), type: "money" },
      max6to17: { value: c(6883), type: "money" }
    },
    formula: {
      kind: "add",
      args: [
        { kind: "mulInt", base: { kind: "param", name: "maxUnder6" }, count: fact3("numCcbChildrenUnder6") },
        { kind: "mulInt", base: { kind: "param", name: "max6to17" }, count: fact3("numCcbChildren6to17") }
      ]
    }
  },
  {
    id: "ca.federal.ccb_reduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit reduction, element Q (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt: "\u2026Q is (a) where the person's adjusted income for the year does not exceed $30,000, nil, (b) where the person's adjusted income for the year exceeds $30,000 but does not exceed $65,000, the amount determined by multiplying the amount by which the adjusted income exceeds $30,000 by (i) 7% where there is one qualified dependant, (ii) 13.5% where there are two, (iii) 19% where there are three, and (iv) 23% where there are four or more, and (c) where the adjusted income exceeds $65,000, the total of [the fixed amount] and the amount determined by multiplying the amount by which the adjusted income exceeds $65,000 by (i) 3.2% \u2026 (ii) 5.7% \u2026 (iii) 8% \u2026 (iv) 9.5% \u2026 [2016-base thresholds; the benefit-year 2026 figures are $38,237 and $82,847]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      phaseOutStart: { value: c(38237), type: "money" },
      secondThreshold: { value: c(82847), type: "money" },
      // The fixed component above the second threshold. REDUNDANT with the
      // first-tier rates and the two thresholds, which is what lets it be
      // checked — see the file header and test/ccb.test.ts.
      fixed1: { value: c(3123), type: "money" },
      fixed2: { value: c(6022), type: "money" },
      fixed3: { value: c(8476), type: "money" },
      fixed4: { value: c(10260), type: "money" }
    },
    // Two tiers. Below the first threshold: nil. Between them: a percentage of
    // the excess. Above the second: a fixed amount plus a lower percentage.
    formula: {
      kind: "if",
      // No children, no reduction — and no division by an empty count.
      cond: { kind: "cmp", op: "eq", left: TOTAL_CHILDREN, right: { kind: "int", value: "0" } },
      then: money("0"),
      else: {
        kind: "if",
        cond: {
          kind: "cmp",
          op: "le",
          left: rule3("ca.federal.ccb_adjusted_income"),
          right: { kind: "param", name: "secondThreshold" }
        },
        // Tier 1: a percentage of income over the first threshold.
        then: (() => {
          const excess4 = {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule3("ca.federal.ccb_adjusted_income"),
              right: { kind: "param", name: "phaseOutStart" }
            }
          };
          return byCount(at(excess4, { num: "7", den: "100" }), at(excess4, { num: "135", den: "1000" }), at(excess4, { num: "19", den: "100" }), at(excess4, { num: "23", den: "100" }));
        })(),
        // Tier 2: the fixed amount plus a lower percentage of income over the
        // second threshold.
        else: (() => {
          const excess4 = {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule3("ca.federal.ccb_adjusted_income"),
              right: { kind: "param", name: "secondThreshold" }
            }
          };
          const tier = (fixed, rate) => ({
            kind: "add",
            args: [{ kind: "param", name: fixed }, at(excess4, rate)]
          });
          return byCount(tier("fixed1", { num: "32", den: "1000" }), tier("fixed2", { num: "57", den: "1000" }), tier("fixed3", { num: "8", den: "100" }), tier("fixed4", { num: "95", den: "1000" }));
        })()
      }
    }
  },
  {
    id: "ca.federal.child_disability_benefit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Child Disability Benefit, elements N and O (s. 122.61(1))",
    citation: {
      ...CITE,
      excerpt: "\u2026N is the amount determined by the formula $2,730 times the number of qualified dependants in respect of whom an amount may be deducted under section 118.3 \u2026 and O is [the reduction] \u2026 [2016-base amount; the benefit-year 2026 figure is $3,480]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      maxPerChild: { value: c(3480), type: "money" },
      threshold: { value: c(82847), type: "money" }
    },
    // The CDB is not a separate programme — s. 122.61(1) computes it as M
    // inside the same annual formula. It phases out from the SAME second
    // threshold as the base benefit, at 3.2% for one child and 5.7% for two
    // or more.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulInt",
          base: { kind: "param", name: "maxPerChild" },
          count: fact3("numCcbChildrenWithDisabilityCert")
        },
        right: {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "eq",
            left: fact3("numCcbChildrenWithDisabilityCert"),
            right: { kind: "int", value: "0" }
          },
          then: money("0"),
          else: (() => {
            const excess4 = {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule3("ca.federal.ccb_adjusted_income"),
                right: { kind: "param", name: "threshold" }
              }
            };
            return {
              kind: "if",
              cond: {
                kind: "cmp",
                op: "eq",
                left: fact3("numCcbChildrenWithDisabilityCert"),
                right: { kind: "int", value: "1" }
              },
              then: at(excess4, { num: "32", den: "1000" }),
              else: at(excess4, { num: "57", den: "1000" })
            };
          })()
        }
      }
    }
  },
  {
    id: "ca.federal.ccb_annual",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, annual entitlement (s. 122.61(1) A + M)",
    citation: {
      ...CITE,
      excerpt: "\u2026the overpayment \u2026 is deemed to be the amount determined by the formula (A + M)/12 where A is the amount determined by the formula E \u2212 Q \u2026 and M is the amount determined by the formula N \u2212 O\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule3("ca.federal.ccb_base_benefit"),
            right: rule3("ca.federal.ccb_reduction")
          }
        },
        rule3("ca.federal.child_disability_benefit")
      ]
    }
  },
  {
    id: "ca.federal.ccb",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Child Benefit, monthly payment (s. 122.61(1), (1.1))",
    citation: {
      ...CITE,
      excerpt: "\u2026is deemed to be an overpayment \u2026 arising during the particular month \u2026 equal to the amount determined by the formula (A + M)/12 \u2026 (1.1) Notwithstanding subsection (1), if an eligible individual is a shared-custody parent in respect of one or more qualified dependants at the beginning of a month, the overpayment \u2026 is deemed to be equal to the amount determined by the formula 1/2 x (A + B)\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONE monthly payment. s. 122.61(1.1) halves it for a shared-custody
    // parent, on the same reading as the GST credit's s. 122.5(3.06).
    //
    // s. 122.61(2)'s $20 de-minimis rule — where the annual amount is under
    // $240 CRA may pay it as a single lump sum rather than monthly — changes
    // the PAYMENT SCHEDULE, not the entitlement, so it is not modelled here.
    formula: {
      kind: "if",
      cond: fact3("isSharedCustodyParent"),
      then: { kind: "mulRate", base: rule3("ca.federal.ccb_annual"), rate: { num: "1", den: "24" }, round: "half-up" },
      else: { kind: "mulRate", base: rule3("ca.federal.ccb_annual"), rate: { num: "1", den: "12" }, round: "half-up" }
    }
  }
];

// ../corpus-ca-federal/dist/rules/cwb.js
var fact4 = (factId) => ({ kind: "fact", factId });
var rule4 = (ruleId) => ({ kind: "rule", ruleId });
var money2 = (cents2) => ({ kind: "money", cents: cents2 });
var CITE2 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.7",
  section: "s. 122.7(2)-(3)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.7.html"
};
var AGREEMENT_CITE = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 122.7, 122.71; amounts from the CRA form named in the rule title",
  section: "s. 122.71",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.71.html",
  excerpt: "The Minister of Finance may enter into an agreement with the government of a province whereby the amounts determined under subsections 122.7(2) and (3) in respect of an individual resident in the province at the end of a taxation year shall, for that taxation year, be replaced by amounts determined in accordance with the agreement."
};
var HAS_SPOUSE = {
  kind: "and",
  args: [
    {
      kind: "or",
      args: [
        { kind: "cmp", op: "eq", left: fact4("maritalStatus"), right: { kind: "enum", value: "married" } },
        { kind: "cmp", op: "eq", left: fact4("maritalStatus"), right: { kind: "enum", value: "common-law" } }
      ]
    },
    fact4("spouseIsEligibleIndividualForCwb")
  ]
};
var HAS_DEPENDANT = fact4("hasEligibleDependant");
var HAS_FAMILY = { kind: "or", args: [HAS_SPOUSE, HAS_DEPENDANT] };
var SECONDARY_EARNER_MAX = "1638600";
var CWB_ADJUSTED_FAMILY_NET_INCOME = {
  kind: "max0",
  arg: {
    kind: "sub",
    left: {
      kind: "add",
      args: [
        { kind: "rule", ruleId: "ca.federal.adjusted_income_for_benefits" },
        { kind: "if", cond: HAS_SPOUSE, then: fact4("spouseNetIncome"), else: { kind: "money", cents: "0" } }
      ]
    },
    right: { kind: "rule", ruleId: "ca.federal.cwb_secondary_earner_exemption" }
  }
};
var excess = (left, right) => ({
  kind: "max0",
  arg: { kind: "sub", left, right }
});
var at2 = (base, rate) => ({
  kind: "mulRate",
  base,
  rate,
  round: "half-up"
});
var pick = (cond, then, otherwise) => ({
  kind: "if",
  cond,
  then,
  else: otherwise
});
function schedule6Step(opts) {
  return {
    kind: "max0",
    arg: {
      kind: "sub",
      left: { kind: "min", args: [opts.maximum, opts.rate] },
      right: opts.reduction
    }
  };
}
function twoCatFormula(cfg, workingIncome) {
  const maximum = typeof cfg.maximum === "string" ? money2(cfg.maximum) : pick(HAS_FAMILY, money2(cfg.maximum.family), money2(cfg.maximum.single));
  const reductionExcess = excess(rule4("ca.federal.cwb_adjusted_family_net_income"), pick(HAS_FAMILY, money2(cfg.reductionBase.family), money2(cfg.reductionBase.single)));
  const reduction = "num" in cfg.reductionRate ? at2(reductionExcess, cfg.reductionRate) : pick(HAS_FAMILY, at2(reductionExcess, cfg.reductionRate.family), at2(reductionExcess, cfg.reductionRate.single));
  return schedule6Step({
    incomeBase: money2(cfg.incomeBase),
    rate: at2(excess(workingIncome, money2(cfg.incomeBase)), cfg.rate),
    maximum,
    reduction
  });
}
function qcPick(v, lift) {
  return pick(HAS_SPOUSE, pick(HAS_DEPENDANT, lift(v.both), lift(v.spouseOnly)), pick(HAS_DEPENDANT, lift(v.dependantOnly), lift(v.neither)));
}
var R = (num, den) => ({ num, den });
var BASIC = {
  standard: {
    code: "standard",
    form: "5000-S6",
    incomeBase: "300000",
    // $3,000 — line 17, a fixed statutory constant
    rate: R("27", "100"),
    maximum: { single: "163300", family: "281300" },
    reductionBase: { single: "2685500", family: "3063900" },
    reductionRate: R("15", "100")
  },
  AB: {
    code: "AB",
    form: "5009-S6",
    incomeBase: "276000",
    // $2,760
    rate: R("21", "100"),
    maximum: { single: "175000", family: "261900" },
    reductionBase: { single: "2615900", family: "3277200" },
    reductionRate: R("15", "100")
  },
  NU: {
    code: "NU",
    form: "5014-S6",
    incomeBase: "600000",
    // $6,000
    rate: R("14", "100"),
    maximum: { single: "162100", family: "243500" },
    reductionBase: { single: "2683200", family: "3692700" },
    // The only jurisdiction whose phase-out rate varies by family status.
    reductionRate: { single: R("4", "100"), family: R("8", "100") }
  }
};
var DISABILITY = {
  standard: {
    code: "standard",
    form: "5000-S6",
    incomeBase: "115000",
    // $1,150 — not indexed
    rate: R("27", "100"),
    maximum: "84300",
    reductionBase: { single: "3774000", family: "4938900" },
    reductionRate: R("15", "100")
  },
  AB: {
    code: "AB",
    form: "5009-S6",
    incomeBase: "91000",
    // $910
    rate: R("26", "100"),
    maximum: "84300",
    reductionBase: { single: "3782600", family: "5023200" },
    reductionRate: R("15", "100")
  },
  NU: {
    code: "NU",
    form: "5014-S6",
    incomeBase: "480000",
    // $4,800
    rate: R("26", "100"),
    maximum: "93600",
    // $936, not the standard $843
    reductionBase: { single: "6735700", family: "6736500" },
    reductionRate: R("12", "100")
    // not the standard 15%
  }
};
var QC_BASIC = {
  incomeBase: { neither: "240000", spouseOnly: "360000", dependantOnly: "240000", both: "360000" },
  rate: {
    neither: R("373", "1000"),
    spouseOnly: R("373", "1000"),
    dependantOnly: R("20", "100"),
    both: R("239", "1000")
  },
  maximum: { neither: "381206", spouseOnly: "594338", dependantOnly: "204400", both: "380823" },
  reductionBase: {
    neither: "1417005",
    spouseOnly: "2178719",
    dependantOnly: "1434156",
    both: "2200775"
  },
  reductionRate: R("20", "100")
};
var QC_DISABILITY = {
  incomeBase: "120000",
  // $1,200
  rateWithSpouse: R("20", "100"),
  rateWithoutSpouse: R("40", "100"),
  maximum: "85131",
  // $851.31
  reductionBase: {
    neither: "3323035",
    spouseOnly: "5150409",
    dependantOnly: "2456156",
    both: "4104890"
  },
  reductionRate: R("20", "100")
};
function qcBasicFormula(workingIncome) {
  const rateTerm = qcPick(QC_BASIC.rate, (r) => at2(excess(workingIncome, qcPick(QC_BASIC.incomeBase, money2)), r));
  return schedule6Step({
    incomeBase: qcPick(QC_BASIC.incomeBase, money2),
    rate: rateTerm,
    maximum: qcPick(QC_BASIC.maximum, money2),
    reduction: at2(excess(rule4("ca.federal.cwb_adjusted_family_net_income"), qcPick(QC_BASIC.reductionBase, money2)), QC_BASIC.reductionRate)
  });
}
function qcDisabilityFormula(workingIncome) {
  const gained = excess(workingIncome, money2(QC_DISABILITY.incomeBase));
  return schedule6Step({
    incomeBase: money2(QC_DISABILITY.incomeBase),
    // Line 32: 20% with an eligible spouse, 40% without.
    rate: pick(HAS_SPOUSE, at2(gained, QC_DISABILITY.rateWithSpouse), at2(gained, QC_DISABILITY.rateWithoutSpouse)),
    maximum: money2(QC_DISABILITY.maximum),
    reduction: at2(excess(rule4("ca.federal.cwb_adjusted_family_net_income"), qcPick(QC_DISABILITY.reductionBase, money2)), QC_DISABILITY.reductionRate)
  });
}
var WORKING_INCOME = rule4("ca.federal.cwb_working_income");
function jurisdictionRules(step, title, step2Excerpt, table, qcFormula) {
  const mk = (code, form, formula) => ({
    id: `ca.federal.cwb_${step}_${code.toLowerCase()}`,
    version: 1,
    jurisdiction: "ca.federal",
    title: `${title} \u2014 ${code === "standard" ? "standard amounts" : code} (${form})`,
    citation: code === "standard" ? { ...CITE2, excerpt: step2Excerpt } : { ...AGREEMENT_CITE, section: "s. 122.71" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula
  });
  return [
    mk("standard", table.standard.form, twoCatFormula(table.standard, WORKING_INCOME)),
    mk("AB", table.AB.form, twoCatFormula(table.AB, WORKING_INCOME)),
    mk("NU", table.NU.form, twoCatFormula(table.NU, WORKING_INCOME)),
    mk("QC", step === "basic" ? "5005-S6" : "5005-S6", qcFormula(WORKING_INCOME))
  ];
}
var byProvince = (step) => ({
  kind: "match",
  on: fact4("province"),
  cases: [
    { when: "AB", value: rule4(`ca.federal.cwb_${step}_ab`) },
    { when: "NU", value: rule4(`ca.federal.cwb_${step}_nu`) },
    { when: "QC", value: rule4(`ca.federal.cwb_${step}_qc`) }
  ],
  else: rule4(`ca.federal.cwb_${step}_standard`)
});
var cwbRules = [
  {
    id: "ca.federal.cwb_secondary_earner_exemption",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Secondary earner exemption (Schedule 6 line 14)",
    citation: {
      ...CITE2,
      section: "s. 122.7(1)",
      excerpt: "Secondary earner exemption: If your working income (line 5) is less than your eligible spouse's working income, enter whichever is less from column 1: amount from line 5 or line 12. If your working income (line 5) is equal to or more than your eligible spouse's working income, enter whichever is less from column 2: amount from line 5 or line 12. (maximum $16,386) [CRA Schedule 6, line 14]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Takes the LOWER EARNER, chosen by comparing WORKING incomes, and exempts
    // the lesser of that person's working income and their own adjusted net
    // income — so a spouse with $20,000 of working income but only $12,000 of
    // net income after deductions exempts $12,000, not $20,000.
    //
    // Nil without an eligible spouse: the form says "if you had an eligible
    // spouse, continue at line 14; if not, continue at line 15".
    //
    // $16,386 is the same in every jurisdiction, including the three whose
    // other amounts are set by federal-provincial agreement rather than
    // legislation.
    formula: {
      kind: "if",
      cond: HAS_SPOUSE,
      then: {
        kind: "min",
        args: [
          money2(SECONDARY_EARNER_MAX),
          {
            kind: "if",
            cond: {
              kind: "cmp",
              op: "lt",
              left: rule4("ca.federal.cwb_working_income"),
              right: fact4("spouseWorkingIncome")
            },
            then: { kind: "min", args: [rule4("ca.federal.cwb_working_income"), rule4("ca.federal.adjusted_income_for_benefits")] },
            else: { kind: "min", args: [fact4("spouseWorkingIncome"), fact4("spouseNetIncome")] }
          }
        ]
      },
      else: money2("0")
    }
  },
  {
    id: "ca.federal.cwb_adjusted_family_net_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted family net income for the CWB (Schedule 6 line 15)",
    citation: {
      ...CITE2,
      section: "s. 122.7(1)",
      excerpt: "Add the amounts from line 12 in columns 1 and 2. If you had an eligible spouse, continue at line 14; if not, continue at line 15. \u2026 Adjusted family net income: Line 13 minus line 14 [CRA Schedule 6, lines 13 to 15]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: CWB_ADJUSTED_FAMILY_NET_INCOME
  },
  {
    id: "ca.federal.cwb_working_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Working income for the CWB (Schedule 6 line 5)",
    citation: {
      ...CITE2,
      section: "s. 122.7(1)",
      excerpt: "working income of an individual for a taxation year means the total of all amounts each of which is \u2026 the individual's income for the year from an office or employment \u2026 or from a business carried on by the individual\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: { kind: "add", args: [fact4("employmentIncome"), fact4("selfEmploymentIncome")] }
  },
  ...jurisdictionRules("basic", "Canada Workers Benefit, basic amount (Schedule 6 Step 2)", "\u2026the amount determined by the formula A \u2212 B where A is (a) if the individual has neither an eligible spouse nor an eligible dependant for the taxation year, the lesser of $1,395 and 27% of the amount, if any, by which the individual's working income for the taxation year exceeds $3,000 \u2026 and B is (a) \u2026 15% of the amount, if any, by which the individual's adjusted net income for the taxation year exceeds $22,944 \u2026 [2019 base amounts; the indexed TY2025 figures are on CRA Schedule 6 lines 21 and 24]", BASIC, qcBasicFormula),
  {
    id: "ca.federal.cwb_basic",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, basic amount (line 45300, Step 2)",
    citation: {
      ...CITE2,
      excerpt: "\u2026the amount determined by the formula A \u2212 B \u2026 [s. 122.7(2); for Alberta, Quebec and Nunavut the amounts are replaced under s. 122.71 by agreement, and are taken from CRA forms 5009-S6, 5005-S6 and 5014-S6 respectively]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: byProvince("basic")
  },
  ...jurisdictionRules("disability_supplement", "Canada Workers Benefit, disability supplement (Schedule 6 Step 3)", "\u2026the amount determined by the formula C \u2212 D where C is the lesser of $720 and 27% of the amount, if any, by which the individual's working income for the taxation year exceeds $1,150, and D is (a) \u2026 15% of the amount, if any, by which the individual's adjusted net income for the taxation year exceeds $32,244 \u2026 [2019 base amounts; indexed TY2025 figures on CRA Schedule 6 lines 34 and 36]", DISABILITY, qcDisabilityFormula),
  {
    id: "ca.federal.cwb_disability_supplement",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, disability supplement (line 45300, Step 3)",
    citation: {
      ...CITE2,
      excerpt: "\u2026the amount determined by the formula C \u2212 D \u2026 [s. 122.7(3); replaced for Alberta, Quebec and Nunavut under s. 122.71]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Schedule 6 Step 3 is completed only by a filer eligible for the DTC.
    //
    // Line 38 halves the phase-out rate where an eligible SPOUSE is also
    // DTC-entitled, because each spouse then claims a supplement on their own
    // Schedule 6. No fact expresses the spouse's DTC status, so the full rate
    // is used — the conservative direction, since a larger reduction would
    // understate the supplement.
    formula: {
      kind: "if",
      cond: fact4("hasDisabilityTaxCert"),
      then: byProvince("disability_supplement"),
      else: money2("0")
    }
  },
  {
    id: "ca.federal.cwb",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada Workers Benefit, total (line 45300)",
    citation: {
      ...CITE2,
      excerpt: "\u2026is deemed to have paid at the end of the year on account of the individual's tax payable under this Part for the taxation year [s. 122.7(2), (3) \u2014 a REFUNDABLE amount, reported at T1 line 45300 and not part of net federal tax at line 42000]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [rule4("ca.federal.cwb_basic"), rule4("ca.federal.cwb_disability_supplement")]
    }
  },
  {
    id: "ca.federal.advanced_cwb_repayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Advanced Canada Workers Benefit, added back (line 41500)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.72; CRA form 5006-R (2025) Step 5 Part C, line 41500",
      section: "s. 122.72",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.72.html",
      excerpt: "Advanced Canada workers benefit (ACWB) (complete Schedule 6) [T1 line 41500, ADDED in computing net federal tax at line 42000]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // It is ADDED to tax, which reads backwards until the reconciliation is
    // clear. CRA pays up to half the prior year's CWB in advance during the
    // year; the return then adds those advances back at line 41500 and claims
    // the FULL year's entitlement at line 45300. Net of the two the filer
    // keeps exactly the year's benefit, and the advance is neither taxed nor
    // double-counted.
    //
    // Attested from boxes 10 and 11 of the RC210 slip — the corpus cannot
    // derive what CRA chose to advance.
    formula: fact4("advancedCwbReceived")
  }
];

// ../corpus-ca-federal/dist/rules/cpp-self-employed.js
var fact5 = (factId) => ({ kind: "fact", factId });
var rule5 = (ruleId) => ({ kind: "rule", ruleId });
var money3 = (cents2) => ({ kind: "money", cents: cents2 });
var c2 = (dollars) => String(BigInt(dollars) * 100n);
var CPP_CITE = {
  source: "Canada Pension Plan, R.S.C. 1985, c. C-8, ss. 11.1, 11.2, 16, 18, 18.1, 20 and Schedules 1-2; CRA Schedule 8 (5000-S8, 2025)",
  section: "CPP ss. 18, 18.1, 20; Sch. 1-2",
  url: "https://laws-lois.justice.gc.ca/eng/acts/C-8/section-20.html"
};
var cppSelfEmployedRules = [
  {
    id: "ca.federal.cpp_contributory_self_employment_earnings",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Contributory self-employment earnings, base and CPP1 band (Schedule 8)",
    citation: {
      ...CPP_CITE,
      excerpt: "For each year after 1997 the amount of a Year's Basic Exemption is $3,500. [CPP s. 20(2)] \u2026 Your maximum pensionable earnings for 2025 (maximum $71,300) \u2026 Your maximum basic exemption for 2025 (maximum $3,500) [CRA Schedule 8 (2025), lines B and E]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      ympe: { value: c2(71300), type: "money" },
      basicExemption: { value: c2(3500), type: "money" }
    },
    // THE CEILING IS SHARED, and this is Schedule 8 Part 5. The YMPE and the
    // $3,500 basic exemption apply ONCE across all pensionable earnings, not
    // once per source. So the self-employment portion is what remains of the
    // ceiling after employment has used its part:
    //
    //   combined contributory   = max0( min(employment + self, YMPE) − 3,500 )
    //   employment contributory = max0( min(employment,        YMPE) − 3,500 )
    //   self-employment         = the difference
    //
    // With no pensionable employment earnings both subtrahends are nil and
    // this reduces exactly to the previous formula, min(self, YMPE) − 3,500 —
    // so the employment-only and self-employment-only cases are unchanged.
    //
    // This is what the shared-ceiling guard REFUSED over until 2026-08-01.
    // Computing the self-employment path in isolation double-counted the
    // ceiling and over-contributed.
    formula: {
      kind: "sub",
      left: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "min",
            args: [
              {
                kind: "add",
                args: [fact5("pensionableEmploymentEarnings"), fact5("selfEmploymentIncome")]
              },
              { kind: "param", name: "ympe" }
            ]
          },
          right: { kind: "param", name: "basicExemption" }
        }
      },
      right: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "min",
            args: [fact5("pensionableEmploymentEarnings"), { kind: "param", name: "ympe" }]
          },
          right: { kind: "param", name: "basicExemption" }
        }
      }
    }
  },
  {
    id: "ca.federal.cpp2_self_employment_earnings",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Self-employment earnings in the CPP2 band (Schedule 8 line C)",
    citation: {
      ...CPP_CITE,
      excerpt: "\u2026for 2025 and each subsequent year, 1.14 multiplied by the Year's Maximum Pensionable Earnings for that year [CPP s. 18.1(1)(b)] \u2026 Your maximum amount subject to second additional contributions for 2025 (maximum $9,900) [CRA Schedule 8 (2025), line C]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      ympe: { value: c2(71300), type: "money" },
      yampe: { value: c2(81200), type: "money" }
    },
    // Earnings between YMPE and YAMPE — the $9,900 second-additional band —
    // and the SAME shared-ceiling treatment as the base band above. Employment
    // earnings consume the band first; self-employment gets what is left.
    // Reduces to min(self, YAMPE) − YMPE when there are no pensionable
    // employment earnings.
    formula: {
      kind: "sub",
      left: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "min",
            args: [
              {
                kind: "add",
                args: [fact5("pensionableEmploymentEarnings"), fact5("selfEmploymentIncome")]
              },
              { kind: "param", name: "yampe" }
            ]
          },
          right: { kind: "param", name: "ympe" }
        }
      },
      right: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "min",
            args: [fact5("pensionableEmploymentEarnings"), { kind: "param", name: "yampe" }]
          },
          right: { kind: "param", name: "ympe" }
        }
      }
    }
  },
  {
    id: "ca.federal.cpp_base_self_employment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Base CPP contribution on self-employment, both halves (Schedule 8 line 10)",
    citation: {
      ...CPP_CITE,
      excerpt: "Base Contribution Rates \u2026 2003 and each subsequent year | 4.95 | 4.95 | 9.9 [CPP Schedule 1] \u2026 amount from line 9 \xD7 9.9% = (maximum $6,712.20) [CRA Schedule 8 (2025), Part 4 line 10]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // 9.9% = both halves of the 4.95% employee/employer base rate.
    formula: {
      kind: "mulRate",
      base: rule5("ca.federal.cpp_contributory_self_employment_earnings"),
      rate: { num: "99", den: "1000" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.cpp_enhanced_self_employment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Enhanced CPP contributions (CPP1 + CPP2) on self-employment",
    citation: {
      ...CPP_CITE,
      excerpt: "First Additional Contribution Rates \u2026 2024 and each subsequent year | 1.0 | 1.0 | 2.0 \u2026 Second Additional Contribution Rates \u2026 2024 and each subsequent year | 4.0 | 4.0 | 8.0 [CPP Schedule 2] \u2026 amount from line 9 \xD7 2% = (maximum $1,356.00) \u2026 amount from line 6 \xD7 8% = (maximum $792.00) [CRA Schedule 8 (2025), Part 4 lines 11 and 12]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        // CPP1: 2% of the base contributory band
        {
          kind: "mulRate",
          base: rule5("ca.federal.cpp_contributory_self_employment_earnings"),
          rate: { num: "2", den: "100" },
          round: "half-up"
        },
        // CPP2: 8% of the YMPE-to-YAMPE band
        {
          kind: "mulRate",
          base: rule5("ca.federal.cpp2_self_employment_earnings"),
          rate: { num: "8", den: "100" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.cpp_self_employment_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP deduction on self-employment (line 22200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 60(e) and 60(e.1); CRA Schedule 8 (5000-S8, 2025) Part 4",
      section: "paras. 60(e), 60(e.1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable \u2026 (e) the employer's share of the base contribution on self-employed earnings \u2026 (e.1) the enhanced portion of the contribution\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The employer half of the base (50% of the 9.9%), plus ALL of the
    // enhanced contributions. The other half of the base is the s. 118.7
    // credit below — Schedule 8 splits the base 50/50 and routes the whole
    // enhanced portion to the deduction.
    formula: {
      kind: "add",
      args: [
        {
          kind: "mulRate",
          base: rule5("ca.federal.cpp_base_self_employment"),
          rate: { num: "1", den: "2" },
          round: "half-up"
        },
        rule5("ca.federal.cpp_enhanced_self_employment")
      ]
    }
  },
  {
    id: "ca.federal.cpp_self_employment_credit_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP credit amount on self-employment (line 31000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.7; CRA Schedule 8 (5000-S8, 2025) Part 4 line 15",
      section: "s. 118.7",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.7.html",
      excerpt: "\u2026B is the total of \u2026 (a.2) the amount, if any, by which the total of all amounts each of which is an amount payable by the individual as an employee's contribution \u2026 under the Canada Pension Plan\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The employee half of the BASE contribution only — not the enhanced
    // portion, which is deducted rather than credited.
    formula: {
      kind: "mulRate",
      base: rule5("ca.federal.cpp_base_self_employment"),
      rate: { num: "1", den: "2" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.cpp_both_employment_and_self_employment",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Combined employment and self-employment CPP \u2014 reconciled (Schedule 8 Part 5)",
    citation: {
      ...CPP_CITE,
      excerpt: "Your maximum pensionable earnings for 2025 (maximum $71,300) [CRA Schedule 8 (2025) line B \u2014 a single ceiling shared across all pensionable earnings]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // This REFUSED until 2026-08-01, and it was right to: computing the
    // self-employment CPP path in isolation double-counted the ceiling for a
    // filer with both income types and over-contributed.
    //
    // What it needed was one fact — how much of the ceiling employment already
    // used. `pensionableEmploymentEarnings` (T4 box 26) is now asked, and the
    // reconciliation lives where it belongs: inside the two contributory
    // earnings rules above, which now subtract the employment portion. There
    // is nothing left for this rule to add, so it is nil.
    //
    // It is retained rather than deleted, and stays wired into
    // `total_deductions`, because it is the marker for this class of error. If
    // a future change reintroduces per-source ceilings, this is where the
    // guard goes back.
    formula: money3("0")
  }
];

// ../corpus-ca-federal/dist/rules/dependant-credits.js
var fact6 = (factId) => ({ kind: "fact", factId });
var rule6 = (ruleId) => ({ kind: "rule", ruleId });
var money4 = (cents2) => ({ kind: "money", cents: cents2 });
var c3 = (dollars) => String(BigInt(dollars) * 100n);
var excess2 = (left, right) => ({ kind: "max0", arg: { kind: "sub", left, right } });
var ITA2 = "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html";
var SRC = "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.); CRA form 5006-R (2025) Step 5, Schedule 5 (5000-S5)";
var hasSpouse = {
  kind: "or",
  args: [
    { kind: "cmp", op: "eq", left: fact6("maritalStatus"), right: { kind: "enum", value: "married" } },
    { kind: "cmp", op: "eq", left: fact6("maritalStatus"), right: { kind: "enum", value: "common-law" } }
  ]
};
var INFIRM_AUGMENT = 2687;
var CAREGIVER_BASE = 28798;
var CAREGIVER_MAX = 8601;
var dependantCreditRules = [
  {
    id: "ca.federal.eligible_dependant_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amount for an eligible dependant (line 30400)",
    citation: {
      source: SRC,
      section: "para. 118(1)(b)",
      url: ITA2,
      excerpt: "(b) in the case of an individual who does not claim a deduction for the year because of paragraph 118(1)(a) and who, at any time in the year, (i) is (A) a person who is unmarried and who does not live in a common-law partnership \u2026 and (ii) \u2026 maintains a self-contained domestic establishment (in which the individual lives) and actually supports in that establishment a person who, at that time, is \u2026 (D) except in the case of a parent or grandparent of the individual, either under 18 years of age or so dependent by reason of mental or physical infirmity, an amount equal to the total of (iii) the basic personal amount of the individual for the year, and (iv) the amount determined by the formula D + D.01 \u2212 D.1 where D is (A) $2,150 if [the dependent person is 18 or older and infirm] \u2026 and (B) in any other case, nil, D.01 is the basic personal amount of the individual for the year, and D.1 is the dependent person's income for the year"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // GATED ON NOT HAVING A SPOUSE — para. (b) is available only to an
    // individual who does not claim under para. (a). Without the gate a
    // married filer collects the spouse amount AND this one.
    formula: {
      kind: "if",
      cond: { kind: "and", args: [fact6("hasEligibleDependant"), { kind: "not", arg: hasSpouse }] },
      then: excess2({
        kind: "add",
        args: [
          rule6("ca.federal.basic_personal_amount"),
          { kind: "if", cond: fact6("eligibleDependantIsInfirm"), then: money4(c3(INFIRM_AUGMENT)), else: money4("0") }
        ]
      }, fact6("eligibleDependantNetIncome")),
      else: money4("0")
    }
  },
  {
    id: "ca.federal.canada_caregiver_amount_spouse_or_dependant",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for a spouse or eligible dependant 18 or older (line 30425)",
    citation: {
      source: SRC,
      section: "para. 118(1)(d)",
      url: ITA2,
      excerpt: 'Base amount [$28,798] \u2026 Net income for this person from line 23600 of their return \u2026 Line 1 minus line 2 (if negative, enter "0") (maximum $8,601) \u2026 Amount claimed on line 30300 or line 30400 of your return, if applicable \u2026 Allowable amount for this person [Schedule 5, line 30425]'
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Schedule 5 subtracts what was ALREADY claimed at line 30300 or 30400 for
    // the same person, so the two amounts do not stack: the caregiver amount
    // tops the spousal claim up to $8,601, it does not add $8,601 to it. For a
    // spouse with little income the line 30300 claim already exceeds $8,601 and
    // this yields nil, which is why it bites hardest where the dependant's
    // income is high enough to have eaten the spousal claim.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "and", args: [hasSpouse, fact6("spouseIsDependentDueToInfirmity")] },
          {
            kind: "and",
            args: [
              fact6("hasEligibleDependant"),
              fact6("eligibleDependantIsInfirm"),
              fact6("eligibleDependantIsAge18OrOlder"),
              { kind: "not", arg: hasSpouse }
            ]
          }
        ]
      },
      then: {
        kind: "if",
        cond: hasSpouse,
        then: excess2({ kind: "min", args: [money4(c3(CAREGIVER_MAX)), excess2(money4(c3(CAREGIVER_BASE)), fact6("spouseNetIncome"))] }, rule6("ca.federal.spouse_amount")),
        else: excess2({
          kind: "min",
          args: [money4(c3(CAREGIVER_MAX)), excess2(money4(c3(CAREGIVER_BASE)), fact6("eligibleDependantNetIncome"))]
        }, rule6("ca.federal.eligible_dependant_amount"))
      },
      else: money4("0")
    }
  },
  {
    id: "ca.federal.canada_caregiver_amount_other_dependants",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for other infirm dependants 18 or older (line 30450)",
    citation: {
      source: SRC,
      section: "para. 118(1)(d)",
      url: ITA2,
      excerpt: "Base amount [$28,798] \u2026 Infirm dependant's net income from line 23600 of their return \u2026 (maximum $8,601) \u2026 Enter on line 30450 of your return the total of allowable amounts claimed for all dependants. [Schedule 5, line 30450]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ATTESTED as a total. Schedule 5 computes this per dependant — the lesser
    // of $8,601 and $28,798 less THAT dependant's net income — and a
    // per-dependant income list is not expressible in this fact catalogue.
    // Deriving it from a count alone would assume every dependant had nil
    // income and OVERSTATE the credit, which is the wrong direction to err.
    formula: fact6("canadaCaregiverAmountOtherDependants")
  },
  {
    id: "ca.federal.canada_caregiver_amount_infirm_children",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada caregiver amount for infirm children under 18 (line 30500)",
    citation: {
      source: SRC,
      section: "para. 118(1)(b.1)",
      url: ITA2,
      excerpt: "(b.1) $2,150 for each child, who is under the age of 18 years at the end of the taxation year, of the individual and who, by reason of mental or physical infirmity, is likely to be, for a long and continuous period of indefinite duration, dependent on others for significantly more assistance in attending to the child's personal needs and care, when compared to children of the same age"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // A flat per-child amount with no income test, so unlike line 30450 it CAN
    // be derived from a count. $2,150 is the 2017-base figure the statute
    // carries; $2,687 is CRA's TY2025 indexed figure, stated on the return
    // itself at line 30499.
    formula: { kind: "mulInt", base: money4(c3(INFIRM_AUGMENT)), count: fact6("numInfirmChildrenUnder18") }
  },
  {
    id: "ca.federal.volunteer_service_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Volunteer firefighters' and search and rescue volunteers' amount (lines 31220, 31240)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 118.06, 118.07",
      section: "ss. 118.06(2), 118.07(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.06.html",
      excerpt: "(2) For the purpose of computing the tax payable under this Part for a taxation year by an individual who performs eligible volunteer firefighting services in the year, there may be deducted the amount determined by multiplying $6,000 by the appropriate percentage for the taxation year if the individual (a) performs in the year not less than 200 hours of service each of which is an hour of (i) eligible volunteer firefighting service for a fire department, or (ii) eligible search and rescue volunteer service for an eligible search and rescue organization \u2026 [s. 118.07(2)(c) further requires that the individual] has not deducted an amount under section 118.06 for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ONE $6,000 amount, not two. s. 118.07(2)(c) bars the search and rescue
    // claim to anyone who claimed under s. 118.06, so the two lines are
    // alternatives rather than a pair.
    //
    // THE HOURS ARE ADDED, which is why this reads hours and not a yes/no.
    // s. 118.06(2)(a) requires 200 hours "each of which is an hour of (i)
    // eligible volunteer firefighting service ... or (ii) eligible search and
    // rescue volunteer service", and s. 118.07(2)(a) says the same in the
    // other order. So 120 firefighting hours plus 90 search and rescue hours
    // qualifies. A pair of booleans could not express that, and until
    // 2026-08-03 this corpus carried exactly that approximation and
    // understated the credit for anyone who split their volunteering.
    //
    // $6,000 is on the face of ss. 118.06(2) and 118.07(2) and is NOT in the
    // s. 117.1(2) list of indexed amounts, so the rule is open-ended rather
    // than year-versioned.
    formula: {
      kind: "if",
      cond: {
        kind: "cmp",
        op: "ge",
        left: { kind: "add", args: [fact6("volunteerFirefighterHours"), fact6("searchAndRescueVolunteerHours")] },
        right: { kind: "int", value: "200" }
      },
      then: money4(c3(6e3)),
      else: money4("0")
    }
  },
  {
    id: "ca.federal.home_buyers_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Home buyers' amount (line 31270)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.05; CRA form 5006-R (2025) line 31270",
      section: "s. 118.05",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.05.html",
      excerpt: "Home buyers' amount (maximum $10,000) [T1 line 31270]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // A flat claim, not a proportion of the purchase price. Whether the home
    // and the individual qualify is attested; the amount is not.
    formula: { kind: "if", cond: fact6("claimsHomeBuyersAmount"), then: money4(c3(1e4)), else: money4("0") }
  },
  {
    id: "ca.federal.home_accessibility_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Home accessibility expenses (line 31285)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.041; CRA form 5006-R (2025) line 31285",
      section: "s. 118.041(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.041.html",
      excerpt: "Home accessibility expenses (use Federal Worksheet) (maximum $20,000) [T1 line 31285]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: { kind: "min", args: [money4(c3(2e4)), fact6("homeAccessibilityExpenses")] }
  },
  {
    id: "ca.federal.adoption_expenses_amount",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Adoption expenses (line 31300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.01",
      section: "s. 118.01(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.01.html",
      excerpt: "(2) \u2026 there may be deducted the amount determined by the formula A \xD7 B where A is the appropriate percentage for the taxation year; and B is the lesser of (a) $15,000, and (b) the amount determined by the formula C \u2212 D where C is the total of all eligible adoption expenses in respect of the eligible child, and D is the total of all amounts each of which is the amount of a reimbursement or any other form of assistance"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // $15,000 is the base-year figure on the face of s. 118.01(2); s. 117.1
      // indexes it, and $19,580 is the TY2025 result.
      //
      // SOURCED DIFFERENTLY FROM EVERY OTHER AMOUNT IN THIS CORPUS, and the
      // difference is worth stating. CRA does NOT publish this on its
      // indexation page, the T1 line states no maximum and the guide's line
      // 31300 entry gives none, so it cannot be pinned from the documents in
      // docs/sources or docs/reference-local. This rule REFUSED for that
      // reason until 2026-08-03, when three independent sources were found to
      // agree exactly — H&R Block Canada's line 31300 help page states it
      // verbatim ("For tax year 2025, the maximum claimable amount for each
      // child is $19,580"), with TaxTron and Formusa Zuccaro LLP concurring.
      // CRA's own page returns HTTP 403 from this environment.
      //
      // The arithmetic check is the reason the figure is trustworthy AND the
      // reason it was never written from memory: $19,580 / 1.027 is
      // $19,065.2, so TY2024 was $19,065 — not the $19,066 first assumed
      // here, which would have indexed to $19,581. A dollar out, and it would
      // have been invisible.
      maximumPerChild: { value: c3(19580), type: "money" }
    },
    // THE MAXIMUM IS PER ELIGIBLE CHILD, not per return — s. 118.01(2) is
    // written "in respect of the eligible child" and the credit is claimed
    // once for each. A per-child expense list is not expressible here, so the
    // fact carries the figure CRA's line 31300 instruction asks for, which
    // already has the per-child cap applied, and the ceiling below is a GUARD
    // on that figure rather than the computation itself. Entered as CRA
    // directs, it never binds; entered as a raw uncapped total it stops the
    // claim running away.
    formula: {
      kind: "min",
      args: [
        fact6("adoptionExpenses"),
        { kind: "mulInt", base: { kind: "param", name: "maximumPerChild" }, count: fact6("numAdoptedChildren") }
      ]
    }
  },
  {
    id: "ca.federal.disability_transferred_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Disability amount transferred from a dependant (line 31800)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.3(2); CRA Federal Worksheet (5000-D1, 2025)",
      section: "s. 118.3(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.3.html",
      excerpt: "Line 31800. Line 1. Base amount [$10,138] \u2026 Line 2. Maximum supplement [$5,914] \u2026 Line 4. Threshold for child care and attendant care expenses [$3,464] [CRA Federal Worksheet]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ATTESTED. The worksheet computes this per dependant from the $10,138
    // base plus a $5,914 supplement where the dependant is under 18, reduced
    // by child care and attendant care expenses above $3,464 and by however
    // much of the credit the dependant needs against their own tax. None of
    // those inputs is expressible here, and all of them REDUCE the transfer,
    // so deriving it from the base would overstate.
    formula: fact6("disabilityAmountTransferredFromDependant")
  },
  {
    id: "ca.federal.tuition_transferred_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Tuition amount transferred from a child or grandchild (line 32400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.9",
      section: "s. 118.9",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.9.html",
      excerpt: "Where for a taxation year the person designated in a return \u2026 there may be deducted in computing the individual's tax payable under this Part for the year the tuition \u2026 amount transferred to the individual"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ATTESTED: the transferable amount is what the student does NOT need to
    // reduce their own tax to nil, capped at $5,000, and the student's return
    // is not in this corpus.
    formula: fact6("tuitionAmountTransferredFromChild")
  },
  {
    id: "ca.federal.amounts_transferred_from_spouse",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amounts transferred from a spouse or common-law partner (line 32600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.8; CRA Schedule 2 (5000-S2, 2025)",
      section: "s. 118.8",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.8.html",
      excerpt: "For the purpose of computing the tax payable under this Part for a taxation year by an individual who, at any time in the year, is a married person or a person who is in a common-law partnership \u2026 there may be deducted the amount determined by the formula A + B \u2212 C"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // ATTESTED via Schedule 2, which works from the SPOUSE's return: their
    // unused age, pension, disability and tuition amounts after reducing their
    // own tax to nil. Gated on actually having a spouse — s. 118.8 opens with
    // that condition.
    formula: {
      kind: "if",
      cond: hasSpouse,
      then: fact6("amountsTransferredFromSpouse"),
      else: money4("0")
    }
  }
];
var politicalContributionRules = [
  {
    id: "ca.federal.political_contribution_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal political contribution tax credit (line 41000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 127(3); CRA Federal Worksheet (5000-D1, 2025) line 41000",
      section: "s. 127(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-127.html",
      excerpt: "Line 41000. Line 2. Line 40900 is $400 or less [rate] 75% \u2026 Line 40900 is more than $400 but not more than $750 [base] $400 [rate] 50% [plus] $300 \u2026 Line 40900 is more than $750 [base] $750 [rate] 33.33% [plus] $475 [CRA Federal Worksheet]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "min",
      args: [
        money4(c3(650)),
        {
          kind: "brackets",
          base: fact6("politicalContributionsFederal"),
          accumulate: "exact",
          table: [
            { threshold: "0", rate: { num: "75", den: "100" } },
            { threshold: c3(400), rate: { num: "50", den: "100" } },
            { threshold: c3(750), rate: { num: "3333", den: "10000" } }
          ]
        }
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/deductions.js
var fact7 = (factId) => ({ kind: "fact", factId });
var rule7 = (ruleId) => ({ kind: "rule", ruleId });
var money5 = (cents2) => ({ kind: "money", cents: cents2 });
var c4 = (dollars) => String(BigInt(dollars) * 100n);
var PERIODIC_AMOUNTS = {
  kind: "add",
  args: [
    { kind: "mulInt", base: { kind: "param", name: "periodicDisabledChild" }, count: fact7("numChildrenWithDisabilityCert") },
    { kind: "mulInt", base: { kind: "param", name: "periodicChildUnder7" }, count: fact7("numChildrenUnder7") },
    { kind: "mulInt", base: { kind: "param", name: "periodicOtherChild" }, count: fact7("numOtherEligibleChildren") }
  ]
};
var BOARDING_SCHOOL_EXCESS = {
  kind: "max0",
  arg: {
    kind: "sub",
    left: fact7("boardingSchoolOrOvernightCampExpenses"),
    right: { kind: "mulInt", base: PERIODIC_AMOUNTS, count: fact7("boardingSchoolOrOvernightCampWeeks") }
  }
};
var SECTION_63_1 = {
  kind: "min",
  args: [
    // The amount actually paid, LESS any boarding-school or overnight-camp
    // spending above its own weekly limit. s. 63(1) caps the residential
    // portion separately, so the excess is stripped before the other three
    // limits are applied rather than after.
    { kind: "max0", arg: { kind: "sub", left: fact7("childcareExpenses"), right: BOARDING_SCHOOL_EXCESS } },
    // s. 63(1)(e)(i) — two thirds of earned income.
    {
      kind: "mulRate",
      base: { kind: "add", args: [fact7("employmentIncome"), fact7("selfEmploymentIncome")] },
      rate: { num: "2", den: "3" },
      round: "half-up"
    },
    // s. 63(1)(e)(ii) — the total of the annual amounts.
    {
      kind: "add",
      args: [
        { kind: "mulInt", base: { kind: "param", name: "disabledChild" }, count: fact7("numChildrenWithDisabilityCert") },
        { kind: "mulInt", base: { kind: "param", name: "childUnder7" }, count: fact7("numChildrenUnder7") },
        { kind: "mulInt", base: { kind: "param", name: "otherChild" }, count: fact7("numOtherEligibleChildren") }
      ]
    }
  ]
};
var SECTION_63_2_CAP = {
  kind: "mulInt",
  base: PERIODIC_AMOUNTS,
  count: fact7("supportingPersonQualifyingWeeks")
};
var deductionRules = [
  {
    id: "ca.federal.rrsp_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "RRSP premium deduction (line 20800)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 146(5)",
      section: "s. 146(5)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-146.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year such amount as the taxpayer claims not exceeding the lesser of (a) the amount, if any, by which the total of all amounts each of which is a premium paid by the taxpayer after 1990 and on or before the day that is 60 days after the end of the year under a registered retirement savings plan under which the taxpayer was the annuitant at the time the premium was paid\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The s. 146(1) "RRSP deduction limit" (contribution room) is ATTESTED by
    // the fact, not validated here: room depends on prior-year earned income,
    // pension adjustments and unused room carried forward, none of which the
    // corpus holds. The claimed amount is taken as given.
    formula: fact7("rrspDeduction")
  },
  {
    id: "ca.federal.union_and_professional_dues",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Annual union, professional and like dues (line 21200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 8(1)(i)",
      section: "para. 8(1)(i)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-8.html",
      excerpt: "\u2026(iv) annual dues to maintain membership in a trade union as defined (A) by section 3 of the Canada Labour Code, or (B) in any provincial statute providing for the investigation, conciliation or settlement of industrial disputes, or to maintain membership in an association of public servants the primary object of which is to promote the improvement of the members' conditions of employment or work\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Para. 8(1)(i) allows the deduction only "to the extent that the taxpayer
    // has not been reimbursed, and is not entitled to be reimbursed in respect
    // thereof". Both limbs are ATTESTED by the fact — the corpus has no way to
    // observe a reimbursement or an entitlement to one.
    formula: fact7("unionDues")
  },
  {
    id: "ca.federal.income_without_child_care",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Income computed without reference to s. 63 (for the s. 63(2) test)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 63(2)",
      section: "s. 63(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-63.html",
      excerpt: "Where the income for a taxation year of a taxpayer who has an eligible child for the year exceeds the income for that year of a supporting person of that child (on the assumption that both incomes are computed without reference to this section and paragraphs 60(v.1) and 60(w)\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 63(2)'s income comparison is expressly made "without reference to
    // this section", which is not merely a refinement — it is what makes the
    // test computable at all. Comparing net income would be circular: net
    // income is reduced by the child care deduction, which is what s. 63(2)
    // determines. The Act breaks its own cycle, and this rule follows it.
    //
    // s. 63(2) also excludes paragraphs 60(v.1) (EI benefit repayment) and
    // 60(w) (the Part I.2 tax). This rule is built UP from total income minus
    // a hand-listed subset of deductions, rather than down from net income, so
    // it never picks either up — which is why it stayed correct when 60(w)
    // was modelled on 2026-08-01. That is a property of the construction, not
    // a coincidence: do not "simplify" it to read net_income.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule7("ca.federal.total_income"),
        right: {
          kind: "add",
          args: [
            rule7("ca.federal.rrsp_deduction"),
            rule7("ca.federal.union_and_professional_dues"),
            rule7("ca.federal.cpp_self_employment_deduction"),
            rule7("ca.federal.cpp_both_employment_and_self_employment")
          ]
        }
      }
    }
  },
  {
    id: "ca.federal.child_care_expenses",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Child care expenses (line 21400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 63",
      section: "s. 63(1), (3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-63.html",
      excerpt: "\u2026there may be deducted in computing the taxpayer's income for the year such amount as the taxpayer claims not exceeding the total of all amounts each of which is an amount paid, as or on account of child care expenses incurred for services rendered in the year in respect of an eligible child of the taxpayer \u2026 but not exceeding the amount, if any, by which (e) the lesser of (i) 2/3 of the taxpayer's earned income for the year, and (ii) the total of all amounts each of which is the annual child care expense amount in respect of an eligible child of the taxpayer for the year exceeds (f) the total of all amounts each of which is an amount that is deducted, in respect of the taxpayer's eligible children for the year, under this section in computing the income for the year of an individual (other than the taxpayer)\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    parameters: {
      // s. 63(3) "annual child care expense amount". None of the three is
      // indexed — they are fixed statutory figures, unchanged since 2015.
      disabledChild: { value: c4(11e3), type: "money" },
      // para. (a)
      childUnder7: { value: c4(8e3), type: "money" },
      //    para. (b)(i)
      otherChild: { value: c4(5e3), type: "money" },
      //     para. (b)(ii)
      // s. 63(3) "periodic child care expense amount" — "1/40 of the annual
      // child care expense amount in respect of the child for the year".
      // Exact: 11000/40 = 275, 8000/40 = 200, 5000/40 = 125.
      periodicDisabledChild: { value: c4(275), type: "money" },
      periodicChildUnder7: { value: c4(200), type: "money" },
      periodicOtherChild: { value: c4(125), type: "money" }
    },
    // s. 63(1): the amount claimed, capped by para. (e) at the LESSER of
    // two thirds of earned income and the total of the per-child annual
    // amounts. Para. (f), amounts deducted by another individual under
    // s. 63(2), has no fact and is nil.
    //
    // The three counts are treated as DISJOINT, which is how the claim is
    // actually made: T778 lists each eligible child once, and s. 63(3)(b)
    // opens "if the child is not a person referred to in paragraph (a)", so a
    // child with a disability certificate takes $11,000 INSTEAD OF $8,000,
    // never in addition to it.
    //
    // "Earned income" (s. 63(3)) is approximated by employment plus business
    // income, the same approximation the CWB makes for "working income". The
    // definition also reaches research grants, certain training allowances and
    // disability pensions, none of which the catalogue expresses.
    //
    // s. 63(2) NOW COMPUTES (2026-08-01). It REFUSED for want of C — the
    // number of qualifying weeks — which is now asked. The cap is A x C, and
    // A is built from the PERIODIC amounts, each "1/40 of the annual child
    // care expense amount" per s. 63(3).
    //
    // REMAINING APPROXIMATION, stated rather than hidden: "supporting person"
    // is defined in s. 63(3) as a parent of the child, the taxpayer's spouse
    // or common-law partner, OR anyone who deducted an amount under s. 118 for
    // the child and resided with the taxpayer. This rule keys on the spouse
    // limb only, because that is what the catalogue sees. A filer sharing a
    // home with, say, a grandparent who claimed the child has a supporting
    // person the corpus cannot detect, and s. 63(2) would not be applied.
    //
    // Also not modelled: the periodic (weekly) limits for boarding schools and
    // overnight camps in the s. 63(3) "periodic child care expense amount".
    // No fact distinguishes camp fees from other child care, so a filer
    // claiming camp fees may be allowed more here than s. 63 permits.
    formula: {
      kind: "if",
      cond: { kind: "cmp", op: "le", left: fact7("childcareExpenses"), right: money5("0") },
      then: money5("0"),
      else: {
        kind: "if",
        // s. 63(2) applies only where a supporting person exists AND the
        // taxpayer has the higher income. It is what requires the LOWER
        // earner to make the claim in the ordinary two-parent case.
        //
        // BOTH LIMBS OF THE DEFINITION, as of 2026-08-03. s. 63(3) makes a
        // supporting person anyone other than the taxpayer who is (a) a parent
        // of the child, (b) the taxpayer's spouse or common-law partner, or
        // (c) someone who deducted an amount under s. 118 for the child, in
        // each case having resided with the taxpayer at some point in the year
        // or within 60 days after. This rule keyed only on limb (b), so two
        // co-resident parents who are neither married nor common-law escaped
        // the cap entirely and the higher earner could take the full
        // deduction.
        cond: {
          kind: "or",
          args: [
            {
              kind: "and",
              args: [
                {
                  kind: "or",
                  args: [
                    { kind: "cmp", op: "eq", left: fact7("maritalStatus"), right: { kind: "enum", value: "married" } },
                    { kind: "cmp", op: "eq", left: fact7("maritalStatus"), right: { kind: "enum", value: "common-law" } }
                  ]
                },
                {
                  kind: "cmp",
                  op: "gt",
                  left: rule7("ca.federal.income_without_child_care"),
                  right: fact7("spouseNetIncome")
                }
              ]
            },
            // Limbs (a) and (c). The existence flag is separate from the
            // income because nil income and "no such person" are different
            // facts that give opposite answers here.
            {
              kind: "and",
              args: [
                fact7("hasNonSpouseSupportingPerson"),
                {
                  kind: "cmp",
                  op: "gt",
                  left: rule7("ca.federal.income_without_child_care"),
                  right: fact7("nonSpouseSupportingPersonNetIncome")
                }
              ]
            }
          ]
        },
        // Capped at the LESSER of the s. 63(1) amount and A x C.
        then: { kind: "min", args: [SECTION_63_1, SECTION_63_2_CAP] },
        else: SECTION_63_1
      }
    }
  },
  {
    id: "ca.federal.total_deductions",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total deductions in computing net income (line 23300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(c), Subdivision E",
      section: "s. 3(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt: "\u2026(c) determine the amount, if any, by which the total determined under paragraph (a) plus the amount determined under paragraph (b) exceeds the total of the deductions permitted by Subdivision E in computing the taxpayer's income for the year\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        rule7("ca.federal.rrsp_deduction"),
        rule7("ca.federal.union_and_professional_dues"),
        rule7("ca.federal.child_care_expenses"),
        // Schedule 8: the employer half of base CPP plus the enhanced
        // portion, deductible under paras. 60(e) and 60(e.1).
        rule7("ca.federal.cpp_self_employment_deduction"),
        // Guard: refuses if employment and self-employment CPP would both
        // draw on the single shared YMPE ceiling.
        rule7("ca.federal.cpp_both_employment_and_self_employment"),
        // Landed 2026-08-01 with the deferred federal features.
        rule7("ca.federal.split_pension_deduction"),
        rule7("ca.federal.moving_expenses"),
        // Line 21700. This is where s. 3(d) gives an allowable business
        // investment loss its effect against income from ANY source — as an
        // ordinary Step 3 deduction, not a separate loss chain. It is already
        // excluded from the s. 3(b) capital-loss netting by being a fact of
        // its own.
        rule7("ca.federal.allowable_business_investment_loss"),
        // The remaining Step 3 lines, each attested: RPP and PRPP
        // contributions, the FHSA deduction, disability supports, carrying
        // charges, exploration, other employment expenses, clergy residence,
        // the Armed Forces and police deduction and security options.
        rule7("ca.federal.other_deduction_lines")
      ]
    }
  }
];
var otherDeductionLineRules = [
  {
    id: "ca.federal.other_deduction_lines",
    version: 1,
    jurisdiction: "ca.federal",
    title: "RPP, FHSA, PRPP, disability supports, carrying charges and the rest of Step 3",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 8, 20(1)(c), 60, 64, 147.1; CRA form 5006-R (2025) Step 3",
      section: "Subdivision E",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [fact7("registeredPensionPlanDeduction"), fact7("fhsaDeduction"), fact7("prppEmployerContributions"), fact7("disabilitySupportsDeduction"), fact7("carryingChargesAndInterest"), fact7("explorationAndDevelopmentExpenses"), fact7("otherEmploymentExpenses"), fact7("clergyResidenceDeduction"), fact7("armedForcesAndPoliceDeduction"), fact7("securityOptionsDeductions")]
    }
  }
];

// ../corpus-ca-federal/dist/rules/deferred-features.js
var fact8 = (factId) => ({ kind: "fact", factId });
var rule8 = (ruleId) => ({ kind: "rule", ruleId });
var money6 = (cents2) => ({ kind: "money", cents: cents2 });
var deferredFeatureRules = [
  {
    id: "ca.federal.split_pension_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Elected split-pension amount, deducted (s. 60(c), line 21000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 60(c), 60.03",
      section: "ss. 60(c), 60.03(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.03.html",
      excerpt: "split-pension amount for a taxation year is the amount elected by a pensioner and a pension transferee in a joint election for the taxation year not exceeding the amount determined by the formula 0.5A \xD7 B/C where A is the eligible pension income of the pensioner for the taxation year; B is the number of months in the pensioner's taxation year at any time during which the pensioner was married to, or was in a common-law partnership with, the pension transferee; and C is the number of months in the pensioner's taxation year."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // THE SAME FIGURE MOVES BOTH WAYS on the two returns: the pensioner
    // deducts it under s. 60(c), the transferee includes it under
    // s. 56(1)(a.2). `isPensionSplitTransferee` says which return this is, and
    // without it the corpus would move the money in the wrong direction —
    // which is why that fact exists rather than being inferred.
    //
    // The s. 60.03 ceiling is HALF the pensioner's eligible pension income,
    // prorated by months of the relationship. The proration needs a month
    // count no fact carries, so the enforced cap is the 50% limb; a full-year
    // couple is exact, and a part-year couple could over-elect. The election
    // itself cannot be checked at all — it lives on the other return.
    formula: {
      kind: "if",
      cond: fact8("isPensionSplitTransferee"),
      then: money6("0"),
      else: {
        kind: "min",
        args: [
          fact8("electedSplitPensionAmount"),
          {
            kind: "mulRate",
            base: rule8("ca.federal.pension_and_benefit_income"),
            rate: { num: "1", den: "2" },
            round: "half-up"
          }
        ]
      }
    }
  },
  {
    id: "ca.federal.split_pension_inclusion",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Elected split-pension amount, included (s. 56(1)(a.2), line 11600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 56(1)(a.2)",
      section: "para. 56(1)(a.2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-56.html",
      excerpt: "\u2026there shall be included in computing the income of a taxpayer for a taxation year \u2026 (a.2) the split-pension amount for the taxation year in respect of the taxpayer and a pensioner\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The mirror of the deduction above. Nil unless this return is the
    // transferee's.
    formula: {
      kind: "if",
      cond: fact8("isPensionSplitTransferee"),
      then: fact8("electedSplitPensionAmount"),
      else: money6("0")
    }
  },
  {
    id: "ca.federal.moving_expenses",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Moving expenses (s. 62, line 21900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 62(1)",
      section: "s. 62(1)(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-62.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year amounts paid by the taxpayer as or on account of moving expenses incurred in respect of an eligible relocation, to the extent that (a) they were not paid on the taxpayer's behalf in respect of, in the course of or because of, the taxpayer's office or employment; (b) they were not deductible because of this section in computing the taxpayer's income for the preceding taxation year; (c) the total of those amounts does not exceed [the income earned at the new work location]\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 62(1)(c) caps the deduction at income earned AT THE NEW WORK LOCATION,
    // not at total income — someone who relocates in December and earns little
    // there deducts little, and carries the rest forward. The carryforward is
    // not modelled; the cap is.
    formula: {
      kind: "min",
      args: [fact8("movingExpenses"), fact8("incomeAtNewWorkLocation")]
    }
  },
  {
    id: "ca.federal.non_capital_losses_other_years",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Non-capital losses of other years (Division C, line 25200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 111(1)(a)",
      section: "para. 111(1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-111.html",
      excerpt: "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable \u2026 (a) non-capital losses for the 20 taxation years immediately preceding and the 3 taxation years immediately following the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // UNLIKE net capital losses, a non-capital loss is deductible against
    // income from ANY source and carries no cap tied to the year's gains. Its
    // only limit is the loss balance itself, which CRA tracks across up to 20
    // preceding years — so it is attested, and the deduction cannot exceed net
    // income (taxable income floors at nil regardless).
    formula: fact8("nonCapitalLossesOtherYears")
  },
  {
    id: "ca.federal.capital_gains_deduction",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Capital gains deduction \u2014 lifetime exemption (s. 110.6, line 25400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 110.6",
      section: "s. 110.6(2), (2.1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-110.6.html",
      excerpt: "\u2026there may be deducted such amount as the individual may claim as does not exceed the least of [the individual's unused lifetime capital gains exemption, the cumulative gains limit, and the annual gains limit] \u2026 in computing the individual's taxable income for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The lifetime limit is $1,250,000 of CAPITAL GAINS for 2025 dispositions
    // of qualified small business corporation shares and qualified farm or
    // fishing property. The DEDUCTION is against the taxable half.
    //
    // The lifetime balance is CRA-tracked across every year the individual has
    // ever filed, so it is attested — the same position as the training credit
    // limit and the loss balances. What IS enforced is the annual gains limit
    // in substance: the claim cannot exceed the year's net taxable capital
    // gains, so the deduction can never create a loss.
    formula: {
      kind: "min",
      args: [fact8("capitalGainsDeduction"), rule8("ca.federal.net_taxable_capital_gains")]
    }
  },
  {
    id: "ca.federal.foreign_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal foreign tax credit, non-business (s. 126(1), line 40500)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 126(1)",
      section: "s. 126(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-126.html",
      excerpt: "A taxpayer who was resident in Canada at any time in a taxation year may deduct from the tax for the year otherwise payable under this Part by the taxpayer an amount equal to \u2026 such part of any non-business-income tax paid by the taxpayer for the year to the government of a country other than Canada \u2026 as the taxpayer may claim, not exceeding \u2026 that proportion of the tax for the year otherwise payable under this Part by the taxpayer that the taxpayer's qualifying incomes \u2026 from sources in that country \u2026 is of the taxpayer's income for the year\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // TWO LIMBS, and the second is what stops a high foreign rate importing a
    // Canadian refund: the credit cannot exceed the PROPORTION of Canadian tax
    // that foreign income bears to total income. Someone taxed at 40% abroad
    // on income Canada taxes at 20% gets relief only to the Canadian 20%.
    //
    // mulDiv multiplies before dividing, so the proportion carries no
    // intermediate rounding.
    //
    // SCOPE: non-business income tax only. The s. 126(2) BUSINESS foreign tax
    // credit has its own limit and a 10-year carryforward, and no fact
    // separates business from non-business foreign income — a filer with
    // foreign business tax would need that distinction before this could be
    // extended.
    formula: {
      kind: "if",
      cond: {
        kind: "cmp",
        op: "le",
        left: rule8("ca.federal.total_income"),
        right: money6("0")
      },
      then: money6("0"),
      else: {
        kind: "min",
        args: [
          fact8("foreignNonBusinessTaxPaid"),
          {
            kind: "mulDiv",
            a: rule8("ca.federal.basic_federal_tax"),
            b: fact8("foreignNonBusinessIncome"),
            c: rule8("ca.federal.total_income"),
            round: "half-up"
          }
        ]
      }
    }
  },
  {
    id: "ca.federal.minimum_tax_carryover",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Minimum tax carryover applied (s. 120.2, line 40427)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120.2(1)",
      section: "s. 120.2(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.2.html",
      excerpt: "There may be deducted from the amount that, but for this section, section 120 and subsection 120.4(2), would be an individual's tax payable under this Part for a particular taxation year such amount as the individual claims not exceeding the lesser of (a) the portion of the total of the individual's additional taxes determined under subsection 120.2(3) for the 7 taxation years immediately preceding the particular year that was not deducted in computing the individual's tax payable under this Part for a taxation year preceding the particular year, and (b) the amount, if any, by which (i) the amount that, but for this section, would be the individual's tax payable \u2026 exceeds (ii) the individual's minimum amount for the year\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // LIMB (b) IS THE INTERESTING ONE and it is why this rule belongs with
    // AMT rather than with the other carryforwards. A carryover may only be
    // used down to THIS year's minimum amount — never below it. So a filer
    // who is in AMT again this year cannot use any carryover at all, and one
    // just above the floor can use only the gap. Without that limb a carryover
    // would undo the very floor AMT exists to impose.
    //
    // Limb (a), the seven-year unused balance, is attested: CRA tracks it and
    // one tax year cannot reconstruct it.
    formula: {
      kind: "min",
      args: [
        fact8("minimumTaxCarryoverAvailable"),
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule8("ca.federal.basic_federal_tax_before_carryover"),
            right: rule8("ca.federal.amt_minimum_amount")
          }
        }
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/dividend-tax-credit.js
var fact9 = (factId) => ({ kind: "fact", factId });
var CITE3 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 121",
  section: "s. 121",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-121.html"
};
var dividendTaxCreditRules = [
  {
    id: "ca.federal.dividend_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal dividend tax credit (line 40425)",
    citation: {
      ...CITE3,
      excerpt: "There may be deducted from the tax otherwise payable under this Part by an individual for a taxation year the total of (a) the product of the amount, if any, that is required by subparagraph 82(1)(b)(i) to be included in computing the individual's income for the year multiplied by \u2026 (ii) for taxation years after 2018, 9/13, and (b) the product of the amount, if any, that is required by subparagraph 82(1)(b)(ii) to be included in computing the individual's income for the year multiplied by \u2026 (iv) for taxation years after 2011, 6/11."
    },
    effectiveFrom: "2019-01-01",
    output: { type: "money" },
    // s. 121 multiplies the amount INCLUDED under s. 82(1)(b) — that is the
    // gross-up itself (15% / 38% of the actual dividend), not the dividend and
    // not the grossed-up total.
    formula: {
      kind: "add",
      args: [
        // non-eligible: 9/13 of the 15% gross-up
        {
          kind: "mulRate",
          base: {
            kind: "mulRate",
            base: fact9("nonEligibleDividends"),
            rate: { num: "15", den: "100" },
            round: "half-up"
          },
          rate: { num: "9", den: "13" },
          round: "half-up"
        },
        // eligible: 6/11 of the 38% gross-up
        {
          kind: "mulRate",
          base: {
            kind: "mulRate",
            base: fact9("eligibleDividends"),
            rate: { num: "38", den: "100" },
            round: "half-up"
          },
          rate: { num: "6", den: "11" },
          round: "half-up"
        }
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/dividends.js
var fact10 = (factId) => ({ kind: "fact", factId });
var rule9 = (ruleId) => ({ kind: "rule", ruleId });
var CITE4 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 82(1)(b)",
  section: "s. 82(1)(b)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-82.html"
};
var dividendRules = [
  {
    id: "ca.federal.taxable_eligible_dividends",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable amount of eligible dividends (38% gross-up)",
    citation: {
      ...CITE4,
      excerpt: "\u2026(ii) the product of the amount determined under paragraph (a.1) in respect of the taxpayer for the taxation year multiplied by \u2026 (D) for taxation years that end after 2011, 38%"
    },
    effectiveFrom: "2012-01-01",
    // s. 82(1)(b)(ii)(D): taxation years ending after 2011
    output: { type: "money" },
    // 138% of the actual dividend = the dividend plus the 38% gross-up.
    formula: {
      kind: "mulRate",
      base: fact10("eligibleDividends"),
      rate: { num: "138", den: "100" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.taxable_non_eligible_dividends",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable amount of non-eligible dividends (15% gross-up)",
    citation: {
      ...CITE4,
      excerpt: "\u2026(i) the product of the amount determined under paragraph (a) in respect of the taxpayer for the taxation year multiplied by \u2026 (B) for taxation years after 2018, 15%"
    },
    effectiveFrom: "2019-01-01",
    // s. 82(1)(b)(i)(B): taxation years after 2018
    output: { type: "money" },
    formula: {
      kind: "mulRate",
      base: fact10("nonEligibleDividends"),
      rate: { num: "115", den: "100" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.taxable_dividends",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable amount of dividends from taxable Canadian corporations (line 12000)",
    citation: {
      ...CITE4,
      excerpt: "\u2026if the taxpayer is an individual, other than a trust that is a registered charity, the total of (i) [the non-eligible gross-up] and (ii) [the eligible gross-up]"
    },
    effectiveFrom: "2019-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        rule9("ca.federal.taxable_eligible_dividends"),
        rule9("ca.federal.taxable_non_eligible_dividends")
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/donations.js
var fact11 = (factId) => ({ kind: "fact", factId });
var rule10 = (ruleId) => ({ kind: "rule", ruleId });
var c5 = (dollars) => String(BigInt(dollars) * 100n);
var FIRST_TIER = c5(200);
var TOP_BRACKET = c5(253414);
var donationRules = [
  {
    id: "ca.federal.donations_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Charitable donations and gifts credit (line 34900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(3)",
      section: "s. 118.1(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt: "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted such amount as the individual claims not exceeding the amount determined by the formula A \xD7 B + C \xD7 D + E \xD7 F where A is the appropriate percentage for the year; B is the lesser of $200 and the individual's total gifts for the year; C is the highest individual percentage for the year; D is \u2026 (b) in any other case, the lesser of (i) the amount, if any, by which the individual's total gifts for the year exceeds $200, and (ii) the amount, if any, by which the individual's amount taxable for the year for the purposes of subsection 117(2) exceeds the first dollar amount for the year referred to in paragraph 117(2)(e); E is 29%; and F is the amount, if any, by which the individual's total gifts for the year exceeds the total of $200 and the amount determined for D."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      firstTier: { value: FIRST_TIER, type: "money" },
      topBracket: { value: TOP_BRACKET, type: "money" }
      // CRA 5000-S9 line 18
    },
    formula: {
      kind: "add",
      args: [
        // A x B — appropriate percentage on the first $200
        {
          kind: "mulRate",
          base: {
            kind: "min",
            args: [{ kind: "param", name: "firstTier" }, rule10("ca.federal.total_gifts")]
          },
          rate: { num: "145", den: "1000" },
          round: "half-up"
        },
        // C x D — 33% on gifts over $200, capped by income in the top bracket
        {
          kind: "mulRate",
          base: {
            kind: "min",
            args: [
              {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule10("ca.federal.total_gifts"),
                  right: { kind: "param", name: "firstTier" }
                }
              },
              {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule10("ca.federal.taxable_income"),
                  right: { kind: "param", name: "topBracket" }
                }
              }
            ]
          },
          rate: { num: "33", den: "100" },
          round: "half-up"
        },
        // E x F — 29% on the remainder
        {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: {
                kind: "max0",
                arg: {
                  kind: "sub",
                  left: rule10("ca.federal.total_gifts"),
                  right: { kind: "param", name: "firstTier" }
                }
              },
              right: {
                kind: "min",
                args: [
                  {
                    kind: "max0",
                    arg: {
                      kind: "sub",
                      left: rule10("ca.federal.total_gifts"),
                      right: { kind: "param", name: "firstTier" }
                    }
                  },
                  {
                    kind: "max0",
                    arg: {
                      kind: "sub",
                      left: rule10("ca.federal.taxable_income"),
                      right: { kind: "param", name: "topBracket" }
                    }
                  }
                ]
              }
            }
          },
          rate: { num: "29", den: "100" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.donations_annual_limit",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Annual limit on total gifts (s. 118.1(1); Schedule 9 line 8)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(1) 'total gifts'",
      section: "s. 118.1(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt: "total gifts of an individual for a taxation year means the total of (a) the least of (i) the individual's total charitable gifts for the year, (ii) the individual's income for the year where the individual dies in the year or in the following taxation year, and (iii) in any other case, the lesser of the individual's income for the year and the amount determined by the formula 0.75A + 0.25 (B + C + D \u2212 E) where A is the individual's income for the year, B is the total of all amounts, each of which is that proportion of the individual's taxable capital gain for the taxation year in respect of a gift made by the individual in the taxation year \u2026 C is the total of all amounts each of which is a taxable capital gain of the individual for the year, because of subsection 40(1.01) \u2026 D is the total of all amounts each of which is determined in respect of the individual's depreciable property of a prescribed class\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The famous "75% of net income" limit is nowhere stated as 75% in the
    // Act — s. 118.1(1) expresses it as 0.75A + 0.25(B + C + D − E), and a
    // search of the whole ITA for "75%" finds twenty-three occurrences, none
    // about gifts. CRA's Schedule 9 is the readable form of the same rule:
    // line 6 is "net income x 75%", line 7 is 25% of gifts of capital
    // property, and line 8 adds them.
    //
    // B, C, D and E all concern GIFTS OF CAPITAL PROPERTY — donated
    // securities, donated depreciable property and s. 40(1.01) reserves. No
    // fact expresses a gift in kind, so all four are nil and the limit reduces
    // to the lesser of income and 75% of income. A filer who donated
    // appreciated property in kind would be entitled to a HIGHER limit than
    // this computes, so the effect of the gap is to understate the allowable
    // claim, never to overstate it.
    //
    // Element (a)(ii), the full-income limit in the year of death, has no fact
    // and does not apply. The five-year carryforward of an excess is likewise
    // unmodelled — the corpus sees only current-year donations.
    formula: {
      kind: "min",
      args: [
        { kind: "max0", arg: rule10("ca.federal.net_income") },
        {
          kind: "mulRate",
          base: { kind: "max0", arg: rule10("ca.federal.net_income") },
          rate: { num: "75", den: "100" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.total_gifts",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total gifts, after the annual limit (Schedule 9 line 13)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.1(1) 'total gifts'",
      section: "s. 118.1(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.1.html",
      excerpt: "total gifts of an individual for a taxation year means the total of (a) the least of (i) the individual's total charitable gifts for the year \u2026 and (iii) in any other case, the lesser of the individual's income for the year and the amount determined by the formula 0.75A + 0.25 (B + C + D \u2212 E)\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // This is what the s. 118.1(3) credit is computed on. Until 2026-08-01 the
    // corpus REFUSED whenever donations exceeded the limit; the limit is
    // ordinary arithmetic once read out of s. 118.1(1), so it now binds
    // instead. The excess is simply not creditable this year — it carries
    // forward five years, which remains unmodelled and is recorded as such.
    formula: {
      kind: "min",
      args: [fact11("charitableDonations"), rule10("ca.federal.donations_annual_limit")]
    }
  }
];

// ../corpus-ca-federal/dist/rules/gst-credit.js
var fact12 = (factId) => ({ kind: "fact", factId });
var rule11 = (ruleId) => ({ kind: "rule", ruleId });
var money7 = (cents2) => ({ kind: "money", cents: cents2 });
var c6 = (dollars) => String(BigInt(dollars) * 100n);
var CITE5 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.5",
  section: "s. 122.5(3.005)",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.5.html"
};
var HAS_RELATION = fact12("hasGstcQualifiedRelation");
var HAS_DEPENDANT2 = {
  kind: "cmp",
  op: "gt",
  left: fact12("numGstcQualifiedDependants"),
  right: { kind: "int", value: "0" }
};
var gstCreditRules = [
  {
    id: "ca.federal.gstc_adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income for the GST/HST credit (s. 122.5(1))",
    citation: {
      ...CITE5,
      section: "s. 122.5(1)",
      excerpt: "adjusted income, of an individual for a taxation year in relation to a month specified for the taxation year, means the total of the individual's income for the taxation year and the income for the taxation year of the individual's qualified relation, if any, in relation to the specified month, both calculated as if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21); or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The spouse's income is added only where there IS a qualified relation —
    // which is tested at the beginning of the specified month, not at year end.
    formula: {
      kind: "add",
      args: [
        rule11("ca.federal.adjusted_income_for_benefits"),
        {
          kind: "if",
          cond: HAS_RELATION,
          then: fact12("spouseNetIncome"),
          else: money7("0")
        }
      ]
    }
  },
  {
    id: "ca.federal.gst_credit_annual",
    version: 1,
    jurisdiction: "ca.federal",
    title: "GST/HST credit, annual entitlement (s. 122.5(3.005) A \u2212 B)",
    citation: {
      ...CITE5,
      excerpt: "An eligible individual in relation to a month specified for a taxation year who files a return of income for the taxation year is deemed to have paid during the specified month on account of their tax payable under this Part for the taxation year an amount equal to 1/4 of the amount, if any, determined by the formula A \u2212 B where A is the total of (a) $445, (b) $445 for the qualified relation, if any, of the individual in relation to the specified month, (c) if the individual has no qualified relation \u2026 and is entitled to deduct an amount for the taxation year under subsection 118(1) because of paragraph (b) of the description of B in that subsection in respect of a qualified dependant \u2026, $445, (d) $234 times the number of qualified dependants \u2026 other than a qualified dependant in respect of whom an amount is included under paragraph (c) \u2026, (e) if the individual has no qualified relation and has one or more qualified dependants \u2026, $234, and (f) if the individual has no qualified relation and no qualified dependant \u2026, the lesser of $234 and 2% of the amount, if any, by which the individual's income for the taxation year exceeds $11,564; and B is 5% of the amount, if any, by which the individual's adjusted income for the taxation year in relation to the specified month exceeds $46,432."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      base: { value: c6(445), type: "money" },
      // paras. (a), (b), (c)
      perDependant: { value: c6(234), type: "money" },
      // paras. (d), (e), (f)
      singleSupplementFloor: { value: c6(11564), type: "money" },
      // para. (f)
      phaseOutThreshold: { value: c6(46432), type: "money" }
      // B
    },
    // A CAUTION ON $46,432: it is also the TY2026 age-amount threshold in
    // indexation-2025-2026.json. They coincide in 2026 and differ by a dollar
    // in 2025 (the GSTC figure here is statutory; the age amount is $45,522).
    // Never reuse one for the other.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        // ── A ──────────────────────────────────────────────────────────────
        left: {
          kind: "add",
          args: [
            // (a) the individual
            { kind: "param", name: "base" },
            // (b) the qualified relation
            {
              kind: "if",
              cond: HAS_RELATION,
              then: { kind: "param", name: "base" },
              else: money7("0")
            },
            // (c) a single filer claiming the s. 118(1)(b) eligible-dependant
            //     credit gets a THIRD $445, standing in for the missing
            //     relation. (d) then excludes that child from the $234 count.
            // (d) $234 for each other qualified dependant.
            // (e) a further $234 where there is no relation but at least one
            //     dependant.
            {
              kind: "if",
              cond: HAS_RELATION,
              // With a relation: (c) and (e) do not apply, so every dependant
              // counts at $234 under (d).
              then: {
                kind: "mulInt",
                base: { kind: "param", name: "perDependant" },
                count: fact12("numGstcQualifiedDependants")
              },
              else: {
                kind: "if",
                cond: HAS_DEPENDANT2,
                // No relation, at least one dependant: $445 under (c) for the
                // first, $234 each for the rest under (d), plus $234 under (e).
                then: {
                  kind: "add",
                  args: [
                    { kind: "param", name: "base" },
                    {
                      kind: "mulInt",
                      base: { kind: "param", name: "perDependant" },
                      count: {
                        kind: "sub",
                        left: fact12("numGstcQualifiedDependants"),
                        right: { kind: "int", value: "1" }
                      }
                    },
                    { kind: "param", name: "perDependant" }
                  ]
                },
                // (f) No relation and no dependant: the lesser of $234 and 2%
                //     of income over $11,564. Note this limb reads INCOME, not
                //     adjusted income — the statute distinguishes them here.
                else: {
                  kind: "min",
                  args: [
                    { kind: "param", name: "perDependant" },
                    {
                      kind: "mulRate",
                      base: {
                        kind: "max0",
                        arg: {
                          kind: "sub",
                          left: rule11("ca.federal.adjusted_income_for_benefits"),
                          right: { kind: "param", name: "singleSupplementFloor" }
                        }
                      },
                      rate: { num: "2", den: "100" },
                      round: "half-up"
                    }
                  ]
                }
              }
            }
          ]
        },
        // ── B ── 5% of adjusted income over $46,432 ────────────────────────
        right: {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              left: rule11("ca.federal.gstc_adjusted_income"),
              right: { kind: "param", name: "phaseOutThreshold" }
            }
          },
          rate: { num: "5", den: "100" },
          round: "half-up"
        }
      }
    }
  },
  {
    id: "ca.federal.gst_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "GST/HST credit, quarterly payment (s. 122.5(3.005), (3.06))",
    citation: {
      ...CITE5,
      excerpt: "\u2026deemed to have paid during the specified month \u2026 an amount equal to 1/4 of the amount, if any, determined by the formula A \u2212 B \u2026 (3.06) Notwithstanding subsection (3.005), if an eligible individual is a shared-custody parent \u2026 the amount deemed by subsection (3.005) to have been paid during the specified month is equal to the amount determined by the formula 0.5 \xD7 (A + B)\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONE quarterly payment. A TY2025 return drives four of them — July 2026,
    // October 2026, January 2027, April 2027 (s. 122.5(4.5)) — all equal.
    //
    // s. 122.5(3.06) halves the entitlement for a shared-custody parent. Its
    // formula reads 0.5 x (A + B) where A and B are the amounts that would be
    // determined for this individual and for the other parent respectively;
    // where both are computed on the same facts that is simply half.
    formula: {
      kind: "if",
      cond: fact12("isSharedCustodyParent"),
      then: {
        kind: "mulRate",
        base: rule11("ca.federal.gst_credit_annual"),
        rate: { num: "1", den: "8" },
        round: "half-up"
      },
      else: {
        kind: "mulRate",
        base: rule11("ca.federal.gst_credit_annual"),
        rate: { num: "1", den: "4" },
        round: "half-up"
      }
    }
  }
];

// ../corpus-ca-federal/dist/rules/income.js
var fact13 = (factId) => ({ kind: "fact", factId });
var rule12 = (ruleId) => ({ kind: "rule", ruleId });
var incomeRules = [
  {
    id: "ca.federal.employment_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Income from an office or employment (line 10100)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 5(1)",
      section: "s. 5(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-5.html",
      excerpt: "Subject to this Part, a taxpayer's income for a taxation year from an office or employment is the salary, wages and other remuneration, including gratuities, received by the taxpayer in the year."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: fact13("employmentIncome")
  },
  {
    id: "ca.federal.business_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Income from a business (lines 13500\u201314300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 9(1)",
      section: "s. 9(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-9.html",
      excerpt: "Subject to this Part, a taxpayer's income for a taxation year from a business or property is the taxpayer's profit from that business or property for the year."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 9(1) income is PROFIT. The fact is documented as net of expenses, so
    // the corpus does not re-derive it — expenses are the filer's attestation.
    formula: fact13("selfEmploymentIncome")
  },
  {
    id: "ca.federal.interest_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Interest and other investment income (line 12100)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 12(1)(c)",
      section: "para. 12(1)(c)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-12.html",
      excerpt: "There shall be included in computing the income of a taxpayer for a taxation year as income from a business or property such of the following amounts as are applicable \u2026 (c) \u2026any amount received or receivable by the taxpayer in the year \u2026 as, on account of, in lieu of payment of or in satisfaction of, interest"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Para. 12(1)(c) is the authority for INTEREST. Other components reported
    // on line 12100 (e.g. certain trust and foreign investment amounts) arise
    // under other inclusion provisions and are not separately modelled.
    formula: fact13("interestIncome")
  },
  {
    id: "ca.federal.pension_and_benefit_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Pension, CPP/QPP, OAS, EI and RRSP income (lines 11300\u201311900, 12900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 56(1)(a), 56(1)(a.1), 56(1)(r); s. 146(8)",
      section: "s. 56(1); s. 146(8)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-56.html",
      excerpt: "Without restricting the generality of section 3, there shall be included in computing the income of a taxpayer for a taxation year, (a) any amount received by the taxpayer in the year as, on account or in lieu of payment of, or in satisfaction of, (i) a superannuation or pension benefit \u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        fact13("taxablePensionIncome"),
        fact13("cppQppBenefits"),
        fact13("oasBenefits"),
        fact13("eiBenefits"),
        fact13("rrspWithdrawals")
      ]
    }
  },
  {
    id: "ca.federal.total_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total income (line 15000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(a)\u2013(b)",
      section: "s. 3(a)\u2013(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt: "The income of a taxpayer for a taxation year for the purposes of this Part is the taxpayer's income for the year determined by the following rules: (a) determine the total of all amounts each of which is the taxpayer's income for the year (other than a taxable capital gain from the disposition of a property) from a source inside or outside Canada, including \u2026 the taxpayer's income for the year from each office, employment, business and property, (b) determine the amount, if any, by which (i) the total of (A) all of the taxpayer's taxable capital gains for the year \u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // s. 3(a) sources first, then the s. 3(b) taxable capital gains figure.
    // Taxable capital gains are kept separate rather than folded into (a)
    // because s. 3(a) expressly excludes them.
    formula: {
      kind: "add",
      args: [
        rule12("ca.federal.employment_income"),
        rule12("ca.federal.business_income"),
        rule12("ca.federal.interest_income"),
        rule12("ca.federal.taxable_dividends"),
        rule12("ca.federal.pension_and_benefit_income"),
        // s. 3(b): taxable capital gains NET of allowable capital losses,
        // floored at nil. Was the gross figure until 2026-08-01.
        rule12("ca.federal.net_taxable_capital_gains"),
        // s. 56(1)(a.2): the transferee INCLUDES the elected split-pension
        // amount the pensioner deducts under s. 60(c).
        rule12("ca.federal.split_pension_inclusion"),
        // Lines 11700 and 12500. Both are TAXABLE and belong in total income,
        // and both are stripped out again by the s. 122.6 "adjusted income"
        // definition — see ca.federal.adjusted_income. So they raise tax
        // without reducing the CCB, the GST/HST credit, the CWB or the
        // provincial low-income reductions.
        fact13("uccbIncome"),
        fact13("rdspIncome"),
        // Line 14700: workers' compensation, social assistance and net federal
        // supplements. They belong in TOTAL income and are taken out again at
        // line 25000 in computing TAXABLE income, so they change no tax
        // directly — but they raise NET income at line 23600, which is what
        // every income-tested benefit, the OAS recovery tax and the medical
        // floor measure on. Omitting them overstated benefits.
        rule12("ca.federal.other_payments"),
        // The remaining Step 2 lines, each an attested NET figure the T1 asks
        // for rather than something this corpus derives: rental income is net
        // of T776 expenses and capital cost allowance, the scholarship line is
        // net of the s. 56(3) exemption, and support payments received are the
        // TAXABLE portion only (child support under a post-April-1997
        // agreement is not).
        rule12("ca.federal.other_income_lines")
      ]
    }
  }
];
var otherPaymentsRules = [
  {
    id: "ca.federal.other_payments",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Workers' compensation, social assistance and net federal supplements (line 14700)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), subparas. 56(1)(a)(i) and (vi), paras. 56(1)(r), (u); s. 110(1)(f); CRA form 5006-R (2025) lines 14400-14700",
      section: "para. 56(1)(u); subpara. 110(1)(f)(ii)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-110.html",
      excerpt: "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable \u2026 (f) \u2026 (ii) an amount that is \u2026 a social assistance payment made on the basis of a means, needs or income test \u2026 (iii) workers' compensation \u2026 to the extent that it is included in computing the taxpayer's income for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [
        fact13("workersCompensationBenefits"),
        fact13("socialAssistancePayments"),
        fact13("netFederalSupplements")
      ]
    }
  }
];
var otherIncomeLineRules = [
  {
    id: "ca.federal.other_income_lines",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Rental, partnership, support, FHSA, scholarship and other income",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 9, 56(1)(b), 56(1)(n), 56(3), 96, 146.6; CRA form 5006-R (2025) Step 2",
      section: "s. 3(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt: "determine the total of all amounts each of which is the taxpayer's income for the year (other than a taxable capital gain from the disposition of a property) from a source inside or outside Canada, including \u2026 the taxpayer's income for the year from each office, employment, business and property"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "add",
      args: [fact13("netRentalIncome"), fact13("limitedPartnershipIncome"), fact13("supportPaymentsReceived"), fact13("fhsaIncome"), fact13("otherIncome"), fact13("taxableScholarshipIncome")]
    }
  }
];

// ../corpus-ca-federal/dist/rules/net-tax.js
var rule13 = (ruleId) => ({ kind: "rule", ruleId });
var money8 = (cents2) => ({ kind: "money", cents: cents2 });
var netTaxRules = [
  {
    id: "ca.federal.net_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Net federal tax (line 42000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 117(2), 118, 118.1(3), 121; CRA form 5006-R (2025) Step 5",
      section: "s. 117(2); Division E",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-117.html",
      excerpt: "The tax payable under this Part by an individual on the individual's taxable income \u2026 for a taxation year is [the s. 117(2) rate table]; Division E then provides the deductions in computing tax payable, including the s. 118 non-refundable credits, the s. 118.1 gifts credit and the s. 121 dividend tax credit."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Non-refundable: floors at nil, never negative.
    //
    // The OAS recovery tax is NOT here. It is levied under Part I.2 and
    // reported at line 42200, which CRA's return places in STEP 6 — line 42200
    // is one of the addends of line 43500 "Total payable", alongside line 42000
    // itself, Schedule 8 CPP (42100), Schedule 13 EI (42120) and provincial tax
    // (42800). Adding it to line 42000 double-counts it against CRA's own
    // arithmetic. Verified against 5006-R (2025) page 7, where Part C ends at
    // "42000 Net federal tax: add lines 139 to 141" — lines 139-141 being
    // 41700, 41500 (ACWB) and 41800 (special taxes), with 42200 appearing only
    // afterwards at line 146. `ca.federal.oas_recovery_tax` remains an
    // answerable rule in its own right; it simply does not belong to this line.
    formula: {
      kind: "add",
      args: [
        // Line 42900 less the s. 126 foreign tax credit at line 40500, which
        // CRA's return subtracts between 42900 and 41700. Floored at nil: the
        // FTC is non-refundable, so foreign tax above the Canadian tax on the
        // same income is relieved to zero and no further.
        {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule13("ca.federal.basic_federal_tax"),
            right: {
              kind: "add",
              args: [
                rule13("ca.federal.foreign_tax_credit"),
                // Line 41000, one of the line 41600 credits CRA subtracts
                // between line 40600 and line 41700. A Part C credit against
                // tax, so it is worth its face value rather than the
                // appropriate percentage of an amount.
                rule13("ca.federal.political_contribution_credit"),
                // The other two line 41600 credits. Both are attested as the
                // CREDIT rather than derived: Form T2038(IND) carries
                // per-expenditure rates and a carryforward this corpus does
                // not track, and the T1 states no rate for turning line
                // 41300's share cost into line 41400's allowable credit.
                { kind: "fact", factId: "investmentTaxCreditNonRefundable" },
                { kind: "fact", factId: "labourSponsoredFundsTaxCredit" }
              ]
            }
          }
        },
        // s. 127.5 replaces the ordinary computation when the minimum amount
        // exceeds it; the excess is what line 42000 gains. Nil whenever AMT
        // does not bite, which is the ordinary case.
        rule13("ca.federal.amt_additional_tax"),
        // Line 41500. The Advanced Canada Workers Benefit is ADDED here, which
        // reads backwards until you see the reconciliation: CRA pays up to
        // half the prior year's CWB in advance, so the return adds the advance
        // back to tax and then claims the FULL year's entitlement at line
        // 45300. Net of the two, the filer keeps the year's actual benefit.
        //
        // This was a genuine missing ADDEND of line 42000 — the exact class of
        // gap `net_tax_completeness` exists to catch, and the first one found
        // since AMT. Omitting it understated net federal tax for every filer
        // who received advances.
        rule13("ca.federal.advanced_cwb_repayment")
      ]
    }
  },
  {
    id: "ca.federal.net_tax_completeness",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Completeness guard \u2014 refuses when an unmodelled line-42000 component applies",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 180.2, 127.5, 120(2); Canada Pension Plan, s. 10",
      section: "ss. 180.2, 127.5, 120(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-180.2.html",
      excerpt: "Every individual shall pay a tax under this Part for each taxation year equal to the lesser of [the OAS recovery tax] \u2026 [s. 180.2, not modelled]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Additive components CANNOT fail loud on their own — an absent addend is
    // just a smaller total. This rule makes the absence detectable: it refuses
    // whenever a fact shows one of them is in play. Callers wanting a
    // completeness-checked answer evaluate this alongside net_tax.
    // TOSI PROVED THIS GUARD CAN BE WRONG. The note here read "there is NO
    // known unmodelled ADDITIVE component of line 42000 left" until
    // 2026-08-03, when a line-by-line sweep of the T1 against the corpus found
    // the tax on split income (s. 120.4, line 40424) feeding line 40400 and
    // thence 42900 and 42000, entirely unmodelled. The guard could not catch
    // it, because the guard only knows what it was told. It is now modelled.
    //
    // The lesson is the sweep, not the guard: "no known gap" means only that
    // nobody has looked lately. The guard is retained, and
    // deliberately yields nil rather than being deleted: the next additive
    // gap (AMT under s. 127.5, decision D2) belongs here the moment work on
    // it starts, and a guard that has to be re-invented is a guard that will
    // not be. Its shrinking from three branches to none is the record of the
    // gaps closing.
    formula: money8("0")
  }
];

// ../corpus-ca-federal/dist/rules/provincial/part-b.js
var fact14 = (factId) => ({ kind: "fact", factId });
var rule14 = (ruleId) => ({ kind: "rule", ruleId });
var money9 = (cents2) => ({ kind: "money", cents: cents2 });
var c7 = (dollars) => String(BigInt(dollars) * 100n);
var excess3 = (left, right) => ({
  kind: "max0",
  arg: { kind: "sub", left, right }
});
var hasSpouse2 = {
  kind: "or",
  args: [
    { kind: "cmp", op: "eq", left: fact14("maritalStatus"), right: { kind: "enum", value: "married" } },
    { kind: "cmp", op: "eq", left: fact14("maritalStatus"), right: { kind: "enum", value: "common-law" } }
  ]
};
function partBAmountsTotal(a) {
  const spouseClaim = (base, dependantIncome) => {
    const raw = excess3(money9(c7(base)), fact14(dependantIncome));
    return a.spouseMax === void 0 ? raw : { kind: "min", args: [money9(c7(a.spouseMax)), raw] };
  };
  return {
    kind: "add",
    args: [
      money9(c7(a.basicPersonal)),
      // s. 118(2)'s provincial mirror: the maximum reduced by 15% of net
      // income above the threshold, floored at nil.
      {
        kind: "if",
        cond: fact14("isAge65OrOlder"),
        then: excess3(money9(c7(a.ageMax)), {
          kind: "mulRate",
          base: excess3(rule14("ca.federal.net_income"), money9(c7(a.ageThreshold))),
          rate: { num: "15", den: "100" },
          round: "half-up"
        }),
        else: money9("0")
      },
      { kind: "if", cond: hasSpouse2, then: spouseClaim(a.spouseBase, "spouseNetIncome"), else: money9("0") },
      {
        kind: "if",
        cond: fact14("hasEligibleDependant"),
        then: spouseClaim(a.spouseBase, "eligibleDependantNetIncome"),
        else: money9("0")
      },
      // No age condition — s. 118(3) has none.
      { kind: "min", args: [money9(c7(a.pensionMax)), fact14("taxablePensionIncome")] },
      // Line 58440, with the under-18 supplement each province states on its
      // own worksheet. Saskatchewan is the outlier: its supplement equals its
      // base ($13,986 each), so an under-18 claimant there can reach double.
      {
        kind: "if",
        cond: fact14("hasDisabilityTaxCert"),
        then: {
          kind: "add",
          args: [
            money9(c7(a.disability)),
            a.disabilitySupplement === void 0 ? money9("0") : {
              kind: "if",
              cond: fact14("isUnder18ForDisabilityAmount"),
              then: excess3(money9(c7(a.disabilitySupplement)), excess3(fact14("childCareAndAttendantCareExpensesClaimed"), money9(c7(a.disabilityCareThreshold ?? 0)))),
              else: money9("0")
            }
          ]
        },
        else: money9("0")
      },
      fact14("cppContributionsPaid"),
      fact14("eiPremiumsPaid"),
      fact14("studentLoanInterest"),
      fact14("tuitionFees"),
      // The caregiver and transfer lines every Form 428 carries. All are
      // ATTESTED: each province computes them per dependant against that
      // dependant's income using its OWN base and maximum — Ontario's
      // disability transfer works from $10,298, BC's from $9,699, Alberta's
      // from $17,219 — so neither the federal figure nor another province's
      // can be reused, and a per-dependant income list is not expressible
      // here. Only one province's figures are ever needed, because a filer is
      // resident in exactly one.
      //
      // Omitting them was an UNDERSTATEMENT of credit in every province.
      fact14("provincialCaregiverAmount"),
      //              58185 / 58175 / 58400
      ...a.hasSeparateInfirmDependantLine === false ? [] : [fact14("provincialInfirmDependantAmount")],
      // 58200
      fact14("provincialDisabilityTransferredAmount"),
      //                  58480
      ...a.hasTuitionTransferFromChild === false ? [] : [fact14("provincialTuitionTransferredAmount")],
      // 58600
      fact14("provincialAmountsTransferredFromSpouse"),
      //                 58640
      // Line 58729. ATTESTED as the allowable figure the worksheet produces:
      // the floor is applied per dependant against THAT dependant's own net
      // income, which no fact here can hold.
      fact14("medicalExpensesOtherDependants"),
      //                         58729
      excess3(fact14("medicalExpenses"), {
        kind: "min",
        args: [
          money9(c7(a.medicalCeiling)),
          { kind: "mulRate", base: rule14("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" }
        ]
      }),
      ...a.extraAmounts ?? []
    ]
  };
}
function partB(a) {
  return {
    kind: "add",
    args: [
      { kind: "mulRate", base: partBAmountsTotal(a), rate: a.creditRate, round: "half-up" },
      {
        kind: "mulRate",
        base: { kind: "min", args: [money9(c7(200)), rule14("ca.federal.total_gifts")] },
        rate: a.donationFirstRate ?? a.creditRate,
        round: "half-up"
      },
      {
        kind: "mulRate",
        base: excess3(rule14("ca.federal.total_gifts"), money9(c7(200))),
        rate: a.donationTopRate,
        round: "half-up"
      }
    ]
  };
}
var adjustedFamilyIncome = {
  kind: "add",
  args: [
    rule14("ca.federal.adjusted_income_for_benefits"),
    { kind: "if", cond: hasSpouse2, then: fact14("spouseNetIncome"), else: money9("0") }
  ]
};
function lowIncomeReduction(opts) {
  const total = { kind: "add", args: opts.amounts };
  return {
    kind: "min",
    args: [
      rule14(opts.taxRuleId),
      excess3(opts.amountsCap === void 0 ? total : { kind: "min", args: [money9(c7(opts.amountsCap)), total] }, {
        kind: "mulRate",
        base: excess3(adjustedFamilyIncome, money9(c7(opts.base))),
        rate: opts.rate,
        round: "half-up"
      })
    ]
  };
}
function partCCredits(minimumTaxCarryoverRate) {
  return {
    kind: "add",
    args: [
      {
        kind: "mulRate",
        base: rule14("ca.federal.minimum_tax_carryover"),
        rate: minimumTaxCarryoverRate,
        round: "half-up"
      },
      fact14("provincialPoliticalContributionCredit"),
      fact14("provincialLabourSponsoredCredit"),
      fact14("provincialForeignTaxCredit"),
      // The last few Part C credits with no line of their own — Ontario's and
      // Nova Scotia's farm donation credits, BC's logging and food donation
      // credits, Saskatchewan's T1237 and Newfoundland's direct equity and
      // resort property credits. One attested total; see the fact.
      fact14("provincialOtherTaxCredits")
    ]
  };
}
function taxOnSplitIncome(topRate) {
  return { kind: "mulRate", base: fact14("splitIncome"), rate: topRate, round: "half-up" };
}

// ../corpus-ca-federal/dist/rules/provincial/alberta.js
var AB_PART_B_AMOUNTS = {
  basicPersonal: 22323,
  ageMax: 6221,
  ageThreshold: 46308,
  spouseBase: 22323,
  pensionMax: 1719,
  disability: 17219,
  disabilitySupplement: 12922,
  disabilityCareThreshold: 3524,
  medicalCeiling: 2884,
  creditRate: { num: "8", den: "100" },
  donationFirstRate: { num: "60", den: "100" },
  donationTopRate: { num: "21", den: "100" },
  // Alberta's Form 428 carries no tuition transfer from a child (no 58600).
  hasTuitionTransferFromChild: false
};
var rule15 = (ruleId) => ({ kind: "rule", ruleId });
var AB428 = {
  source: "Alberta Personal Income Tax Act, R.S.A. 2000, c. A-30; CRA form AB428 (5009-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/alberta.html"
};
var albertaRules = [
  {
    id: "ca.ab.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta tax on taxable income (AB428 Part A)",
    citation: { ...AB428, section: "Alberta PITA s. 6", excerpt: "Alberta tax on taxable income [AB428 Part A \u2014 8% to $60,000, then 10%, 12%, 13%, 14% and 15%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule15("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "8", den: "100" } },
        { threshold: c7(6e4), rate: { num: "10", den: "100" } },
        { threshold: c7(151234), rate: { num: "12", den: "100" } },
        { threshold: c7(181481), rate: { num: "13", den: "100" } },
        { threshold: c7(241974), rate: { num: "14", den: "100" } },
        { threshold: c7(362961), rate: { num: "15", den: "100" } }
      ]
    }
  },
  {
    id: "ca.ab.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta non-refundable tax credits (AB428 Part B, line 61500)",
    citation: { ...AB428, section: "Alberta PITA ss. 8-21", excerpt: "Alberta non-refundable tax credits [AB428 Part B \u2014 amounts totalled at line 52 and multiplied by the 8% Alberta non-refundable tax credit rate at line 53; donations at 60% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Alberta's basic personal amount is $22,323 — by a wide margin the
    // largest in the country, and larger than the federal one. It states NO
    // maximum on the spouse claim, unlike BC and Ontario, so `spouseMax` is
    // omitted rather than set equal to the base.
    formula: partB(AB_PART_B_AMOUNTS)
  },
  {
    id: "ca.ab.supplemental_tax_credit",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta supplemental tax credit (AB428 line 61545)",
    citation: { ...AB428, section: "Alberta PITA s. 8", excerpt: "Line 61545 \u2013 Alberta supplemental tax credit \u2026 Amount from line 58800 of your Form AB428 \u2026 minus \u2026 line 58560 \u2026 \xD7 [8%] \u2026 minus Base amount [$4,800] \u2026 \xD7 Applicable rate [25%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      baseAmount: { value: c7(4800), type: "money" }
    },
    // Restores the pre-2025 10% credit rate on credit amounts above $60,000:
    // $4,800 is 8% of $60,000, and 25% of 8% is the missing 2%. Nil for an
    // ordinary return.
    //
    // MEASURES ON THE AMOUNTS, NOT THE CREDIT. Worksheet line 1 is "Amount
    // from line 58800", which is Part B's line 52 — the total BEFORE the 8%
    // rate. Reading `ca.ab.non_refundable_credits` here would apply the 8%
    // twice and the result would always be nil, because 8% of an 8% credit
    // never reaches the $4,800 base. That is why part-b.ts exports the
    // pre-rate total separately.
    //
    // The worksheet subtracts UNUSED TUITION (line 58560) before applying the
    // rate, so tuition carried forward does not attract the supplement.
    formula: {
      kind: "mulRate",
      base: excess3({
        kind: "mulRate",
        base: excess3(partBAmountsTotal(AB_PART_B_AMOUNTS), { kind: "fact", factId: "tuitionFees" }),
        rate: { num: "8", den: "100" },
        round: "half-up"
      }, { kind: "param", name: "baseAmount" }),
      rate: { num: "25", den: "100" },
      round: "half-up"
    }
  },
  {
    id: "ca.ab.provincial_tax",
    version: 1,
    jurisdiction: "ca.ab",
    title: "Alberta tax (AB428 line 75, T1 line 42800)",
    citation: { ...AB428, section: "Alberta PITA s. 6", excerpt: 'Alberta tax. Line 73 minus line 74 (if negative, enter "0"). Enter this amount on line 42800 of your return. [AB428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Alberta dividend tax credit, Worksheet AB428 line 61520: 8.12% of the
    // grossed-up eligible dividend and 2.18% of the non-eligible.
    //
    // The political contribution, labour-sponsored and provincial foreign tax
    // credits are ATTESTED through partCCredits; the minimum tax carryover is
    // COMPUTED at Alberta's 35%.
    //
    // Still not modelled: the Form T89 stock savings plan credit.
    formula: excess3(excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule15("ca.ab.tax_on_taxable_income"), taxOnSplitIncome({ num: "3", den: "20" })]
    }, {
      kind: "add",
      args: [
        rule15("ca.ab.non_refundable_credits"),
        { kind: "mulRate", base: rule15("ca.federal.taxable_eligible_dividends"), rate: { num: "812", den: "10000" }, round: "half-up" },
        { kind: "mulRate", base: rule15("ca.federal.taxable_non_eligible_dividends"), rate: { num: "218", den: "10000" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "35", den: "100" })
      ]
    }), rule15("ca.ab.supplemental_tax_credit"))
  }
];

// ../corpus-ca-federal/dist/rules/provincial/british-columbia.js
var rule16 = (ruleId) => ({ kind: "rule", ruleId });
var BC428 = {
  source: "Income Tax Act, R.S.B.C. 1996, c. 215; CRA form BC428 (5010-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/british-columbia.html"
};
var britishColumbiaRules = [
  {
    id: "ca.bc.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax on taxable income (BC428 Part A)",
    citation: { ...BC428, section: "ITA (BC) s. 4.1", excerpt: "British Columbia tax on taxable income [BC428 Part A, seven bands from 5.06% to 20.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule16("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "506", den: "10000" } },
        { threshold: c7(49279), rate: { num: "77", den: "1000" } },
        { threshold: c7(98560), rate: { num: "105", den: "1000" } },
        { threshold: c7(113158), rate: { num: "1229", den: "10000" } },
        { threshold: c7(137407), rate: { num: "147", den: "1000" } },
        { threshold: c7(186306), rate: { num: "168", den: "1000" } },
        { threshold: c7(259829), rate: { num: "205", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.bc.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia non-refundable tax credits (BC428 Part B, line 61500)",
    citation: { ...BC428, section: "ITA (BC) ss. 4.3-4.8", excerpt: "British Columbia non-refundable tax credits [BC428 Part B \u2014 amounts totalled at line 54 and multiplied by the 5.06% British Columbia rate at line 55]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Every amount differs from Ontario's, including the medical ceiling
    // ($2,689 against $2,885) and the pension maximum ($1,000 against $1,762).
    // Nothing carries over between provinces except the 3% medical rate and
    // the 15% age phase-out rate, both of which live in the shared builder.
    //
    // BC is one of the few provinces that CAPS the spouse claim below its own
    // base: $11,073 claimable against a $12,181 base.
    formula: partB({
      basicPersonal: 12932,
      ageMax: 5799,
      ageThreshold: 43169,
      spouseBase: 12181,
      spouseMax: 11073,
      pensionMax: 1e3,
      disability: 9699,
      disabilitySupplement: 5659,
      disabilityCareThreshold: 3285,
      medicalCeiling: 2689,
      creditRate: { num: "506", den: "10000" },
      donationTopRate: { num: "205", den: "1000" },
      // BC folds the infirm-dependant amount into its single combined British
      // Columbia caregiver amount at line 58175; there is no line 58200.
      hasSeparateInfirmDependantLine: false
    })
  },
  {
    id: "ca.bc.tax_reduction",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax reduction (BC428 lines 73-79)",
    citation: { ...BC428, section: "ITA (BC) s. 4.3", excerpt: 'If your net income from line 23600 of your return is $40,807 or more, enter "0" on line 79 \u2026 Basic reduction Claim $562 \u2026 Base amount [$25,020] \u2026 Applicable rate [3.56%] \u2026 Line 73 minus line 78 (if negative, enter "0") [BC428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicReduction: { value: c7(562), type: "money" },
      baseAmount: { value: c7(25020), type: "money" }
    },
    // A DIFFERENT SHAPE FROM ONTARIO'S. BC phases a flat $562 out against net
    // income at 3.56%; Ontario computes twice its reduction amount and
    // subtracts the tax. Neither generalises to the other, which is why each
    // province gets its own rule rather than a shared "tax reduction" with
    // swapped parameters.
    //
    // The form's stated $40,807 cut-off is redundant with these three
    // parameters and confirms them: 3.56% x (40,807 − 25,020) = $562.02.
    formula: {
      kind: "min",
      args: [
        rule16("ca.bc.tax_before_reduction"),
        excess3({ kind: "param", name: "basicReduction" }, {
          kind: "mulRate",
          base: excess3(rule16("ca.federal.net_income"), { kind: "param", name: "baseAmount" }),
          rate: { num: "356", den: "10000" },
          round: "half-up"
        })
      ]
    }
  },
  {
    id: "ca.bc.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax before the tax reduction (BC428 line 72)",
    citation: { ...BC428, section: "ITA (BC) s. 4.1", excerpt: 'Line 63 minus line 67 (if negative, enter "0") [BC428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // BC's dividend tax credit: 12% of the grossed-up eligible dividend and
    // 1.96% of the non-eligible.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule16("ca.bc.tax_on_taxable_income"), taxOnSplitIncome({ num: "41", den: "200" })]
    }, {
      kind: "add",
      args: [
        rule16("ca.bc.non_refundable_credits"),
        { kind: "mulRate", base: rule16("ca.federal.taxable_eligible_dividends"), rate: { num: "12", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule16("ca.federal.taxable_non_eligible_dividends"), rate: { num: "196", den: "10000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.bc.provincial_tax",
    version: 1,
    jurisdiction: "ca.bc",
    title: "British Columbia tax (BC428 line 90, T1 line 42800)",
    citation: { ...BC428, section: "ITA (BC)", excerpt: "British Columbia tax. Enter this amount on line 42800 of your return. [BC428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // No surtax and no health premium — BC's MSP premiums ended in 2020 and
    // nothing replaced them on the return, so unlike Ontario there is nothing
    // added after the floor.
    //
    // The political contribution credit, the employee share ownership and
    // venture capital credits and the provincial foreign tax credit are
    // ATTESTED through partCCredits; the minimum tax carryover is COMPUTED at
    // BC's 34.9%.
    //
    // Still not modelled: the logging tax credit and the farmers' food
    // donation credit.
    formula: excess3(
      excess3(rule16("ca.bc.tax_before_reduction"), rule16("ca.bc.tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "349", den: "1000" })
    )
  }
];

// ../corpus-ca-federal/dist/rules/provincial/saskatchewan.js
var fact15 = (factId) => ({ kind: "fact", factId });
var rule17 = (ruleId) => ({ kind: "rule", ruleId });
var money10 = (cents2) => ({ kind: "money", cents: cents2 });
var SK428 = {
  source: "Income Tax Act, 2000, S.S. 2000, c. I-2.01; CRA form SK428 (5008-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/saskatchewan.html"
};
var saskatchewanRules = [
  {
    id: "ca.sk.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan tax on taxable income (SK428 Part A)",
    citation: { ...SK428, section: "Income Tax Act, 2000 s. 8", excerpt: "Saskatchewan tax on taxable income [SK428 Part A \u2014 10.5%, 12.5% and 14.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule17("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "105", den: "1000" } },
        { threshold: c7(53463), rate: { num: "125", den: "1000" } },
        { threshold: c7(152750), rate: { num: "145", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.sk.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan non-refundable tax credits (SK428 Part B, line 61500)",
    citation: { ...SK428, section: "Income Tax Act, 2000 ss. 9-24", excerpt: "Saskatchewan non-refundable tax credits [SK428 Part B \u2014 Senior supplementary amount Claim $2,028; Amount for dependent children born in 2007 or later, Number of children x $7,704; total multiplied by the 10.5% rate at line 52]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 19491,
      ageMax: 5785,
      ageThreshold: 43066,
      spouseBase: 21440,
      spouseMax: 19491,
      pensionMax: 1e3,
      disability: 13986,
      disabilitySupplement: 13986,
      disabilityCareThreshold: 3277,
      medicalCeiling: 2681,
      creditRate: { num: "105", den: "1000" },
      donationTopRate: { num: "145", den: "1000" },
      // Saskatchewan's Form 428 carries no tuition transfer from a child.
      hasTuitionTransferFromChild: false,
      extraAmounts: [
        // Line 19. A flat claim, unlike the age amount above it, which
        // phases out. A senior therefore gets both.
        { kind: "if", cond: fact15("isAge65OrOlder"), then: money10(c7(2028)), else: money10("0") },
        // Line 18. "Born in 2007 or later" is exactly "under 19 at the end
        // of 2025", which is why the fact is expressed that way rather than
        // reusing the CCB counts, whose 6-to-17 band would drop an
        // 18-year-old.
        { kind: "mulInt", base: money10(c7(7704)), count: fact15("numDependentChildrenUnder19") }
      ]
    })
  },
  {
    id: "ca.sk.provincial_tax",
    version: 1,
    jurisdiction: "ca.sk",
    title: "Saskatchewan tax (SK428 line 78, T1 line 42800)",
    citation: { ...SK428, section: "Income Tax Act, 2000 s. 8", excerpt: "Saskatchewan tax. Enter this amount on line 42800 of your return. [SK428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Saskatchewan dividend tax credit, Worksheet SK428 line 61520: 11% of
    // the grossed-up eligible dividend and 2.519% of the non-eligible.
    //
    // The political contribution, labour-sponsored venture capital and
    // provincial foreign tax credits are ATTESTED through partCCredits; the
    // minimum tax carryover is COMPUTED at 50%.
    //
    // Still not modelled: the farm and small business capital gains credit
    // (Form T1237).
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule17("ca.sk.tax_on_taxable_income"), taxOnSplitIncome({ num: "29", den: "200" })]
    }, {
      kind: "add",
      args: [
        rule17("ca.sk.non_refundable_credits"),
        { kind: "mulRate", base: rule17("ca.federal.taxable_eligible_dividends"), rate: { num: "11", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule17("ca.federal.taxable_non_eligible_dividends"), rate: { num: "2519", den: "100000" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "50", den: "100" })
      ]
    })
  }
];

// ../corpus-ca-federal/dist/rules/provincial/manitoba.js
var fact16 = (factId) => ({ kind: "fact", factId });
var rule18 = (ruleId) => ({ kind: "rule", ruleId });
var money11 = (cents2) => ({ kind: "money", cents: cents2 });
var claim = (cond, dollars) => ({ kind: "if", cond, then: money11(c7(dollars)), else: money11("0") });
var MB428 = {
  source: "The Income Tax Act, C.C.S.M. c. I10; CRA form MB428 (5007-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/manitoba.html"
};
var manitobaRules = [
  {
    id: "ca.mb.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba tax on taxable income (MB428 Part A)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4", excerpt: "Manitoba tax on taxable income [MB428 Part A \u2014 10.8%, 12.75% and 17.4%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule18("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "108", den: "1000" } },
        { threshold: c7(47e3), rate: { num: "1275", den: "10000" } },
        { threshold: c7(1e5), rate: { num: "174", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.mb.basic_personal_amount",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba basic personal amount (MB428 line 58040)",
    citation: {
      source: "The Income Tax Act, C.C.S.M. c. I10, s. 4.6(3)(c) and s. 4.6(3.0.1); CRA Worksheet MB428 (5007-D, 2025)",
      section: "s. 4.6(3.0.1)",
      url: "https://web2.gov.mb.ca/laws/statutes/ccsm/i010.php",
      excerpt: "Reduced amount if income exceeds $200,000 \u2026 B is the lesser of (a) $200,000; and (b) the amount by which the individual's income for the year exceeds $200,000. [the reduction being A x (B / $200,000), where A is the basic personal amount of $15,780 under para. 4.6(3)(c)]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      baseAmount: { value: c7(15780), type: "money" },
      threshold: { value: c7(2e5), type: "money" }
    },
    // WRITTEN TO MIRROR s. 4.6(3.0.1) LITERALLY. The reduction is
    // A x (B / $200,000), and B is itself CAPPED at $200,000 — which is what
    // makes the amount reach nil at exactly $400,000 and go no further. The
    // cap is the statute's own device, so it is reproduced rather than
    // replaced by flooring the subtraction; both give identical answers at
    // every income, but only one of them reads like the provision.
    //
    // mulDiv keeps it exact: base x excess / 200,000, with no intermediate
    // rate to round.
    //
    // CRA's Worksheet MB428 states the same thing three ways — $15,780 below
    // $200,000, nil at $400,000 or more, and the calculation in between — and
    // its read-only fields carry base $15,780 with the $200,000 threshold at
    // BOTH line 3 and line 5. Statute and form agree.
    //
    // TaxTips.ca's CALCULATOR disagrees inside the range (about $10 of tax at
    // $300,000), implying a reduction of 8% per dollar rather than the
    // statute's 7.89%. It is not a close question and it is not our error:
    // TaxTips' own Manitoba rates page states the $15,780 amount reaching
    // zero at $400,000, and EY and Sun Life both put the effect at "0.85% on
    // ordinary income" over the range with "$1,704" of credit eliminated —
    // $15,780 x 10.8% is $1,704.24, and $1,704.24 / $200,000 is 0.852%. An
    // 8% reduction would eliminate $1,728 of credit at 0.864% and reach nil
    // at $397,250. Their calculator disagrees with their own rates page.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: { kind: "param", name: "baseAmount" },
        right: {
          kind: "mulDiv",
          a: { kind: "param", name: "baseAmount" },
          b: {
            kind: "min",
            args: [
              { kind: "param", name: "threshold" },
              excess3(rule18("ca.federal.net_income"), { kind: "param", name: "threshold" })
            ]
          },
          c: { kind: "param", name: "threshold" },
          round: "half-up"
        }
      }
    }
  },
  {
    id: "ca.mb.family_tax_benefit",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba family tax benefit (Schedule MB428-A, line 61470)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4.6(10.1)", excerpt: 'Basic amount [$2,065] \u2026 Amount for dependent spouse or common-law partner \u2026 Claim $2,065 \u2026 Age amount for self \u2026 Claim $2,065 \u2026 Disability amount for spouse or common-law partner Claim $2,752 \u2026 Number of dependent children x $2,752 \u2026 Net income from line 23600 of your return x 9% \u2026 Line 10 minus line 11 (if negative, enter "0") [Schedule MB428-A]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // An AMOUNT, not a credit: it enters Part B at line 41 and is credited at
    // 10.8% with everything else.
    //
    // Line 2 is claimed only where the spouse amount itself was, and line 3
    // only where the eligible dependant amount was — hence the same gates as
    // the Part B ladder uses.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "add",
          args: [
            money11(c7(2065)),
            //                                        line 1 basic
            claim(hasSpouse2, 2065),
            //                                line 2
            claim(fact16("hasEligibleDependant"), 2065),
            //             line 3
            claim(fact16("isAge65OrOlder"), 2065),
            //                   line 4
            claim({ kind: "and", args: [hasSpouse2, fact16("spouseIsAge65OrOlder")] }, 2065),
            // line 5
            claim({ kind: "and", args: [hasSpouse2, fact16("spouseHasDisabilityTaxCert")] }, 2752),
            // line 6
            claim(fact16("hasDisabilityTaxCert"), 2752),
            //             line 7, self
            { kind: "mulInt", base: money11(c7(2752)), count: fact16("numDisabledDependantsOver18") },
            // line 8
            { kind: "mulInt", base: money11(c7(2752)), count: fact16("numDependentChildrenUnder19") }
            // line 9
          ]
        },
        right: { kind: "mulRate", base: rule18("ca.federal.net_income"), rate: { num: "9", den: "100" }, round: "half-up" }
      }
    }
  },
  {
    id: "ca.mb.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba non-refundable tax credits (MB428 Part B, line 61500)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4.6", excerpt: "Manitoba non-refundable tax credits [MB428 Part B \u2014 amounts totalled at line 51 and multiplied by the 10.8% Manitoba rate at line 52; donations at 10.8% and 17.4%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // basicPersonal is passed as 0 and the real, income-tested amount is
    // added through extraAmounts — the shared builder takes a flat dollar
    // figure, and Manitoba's is the one that is not flat.
    formula: partB({
      basicPersonal: 0,
      ageMax: 3728,
      ageThreshold: 27749,
      spouseBase: 9134,
      pensionMax: 1e3,
      disability: 6180,
      disabilitySupplement: 3605,
      disabilityCareThreshold: 2112,
      medicalCeiling: 1728,
      creditRate: { num: "108", den: "1000" },
      donationTopRate: { num: "174", den: "1000" },
      extraAmounts: [rule18("ca.mb.basic_personal_amount"), rule18("ca.mb.family_tax_benefit")]
    })
  },
  {
    id: "ca.mb.provincial_tax",
    version: 1,
    jurisdiction: "ca.mb",
    title: "Manitoba tax (MB428 line 74, T1 line 42800)",
    citation: { ...MB428, section: "The Income Tax Act (MB) s. 4", excerpt: "Manitoba tax. Enter this amount on line 42800 of your return. [MB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Manitoba dividend tax credit, Worksheet MB428 line 61520: 8% of the
    // grossed-up eligible dividend and 0.7835% of the non-eligible.
    //
    // All four are now handled: the political contribution, labour-sponsored
    // (Form T1256-1) and provincial foreign tax credits are ATTESTED through
    // partCCredits, and the minimum tax carryover is COMPUTED at 50%.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule18("ca.mb.tax_on_taxable_income"), taxOnSplitIncome({ num: "87", den: "500" })]
    }, {
      kind: "add",
      args: [
        rule18("ca.mb.non_refundable_credits"),
        { kind: "mulRate", base: rule18("ca.federal.taxable_eligible_dividends"), rate: { num: "8", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule18("ca.federal.taxable_non_eligible_dividends"), rate: { num: "7835", den: "1000000" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "50", den: "100" })
      ]
    })
  }
];

// ../corpus-ca-federal/dist/rules/provincial/new-brunswick.js
var fact17 = (factId) => ({ kind: "fact", factId });
var rule19 = (ruleId) => ({ kind: "rule", ruleId });
var money12 = (cents2) => ({ kind: "money", cents: cents2 });
var claim2 = (cond, dollars) => ({ kind: "if", cond, then: money12(c7(dollars)), else: money12("0") });
var NB428 = {
  source: "New Brunswick Income Tax Act, R.S.N.B. 1973, c. I-2; CRA form NB428 (5004-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/new-brunswick.html"
};
var newBrunswickRules = [
  {
    id: "ca.nb.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax on taxable income (NB428 Part A)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: "New Brunswick tax on taxable income [NB428 Part A \u2014 9.4%, 14%, 16% and 19.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule19("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "94", den: "1000" } },
        { threshold: c7(51306), rate: { num: "14", den: "100" } },
        { threshold: c7(102614), rate: { num: "16", den: "100" } },
        { threshold: c7(190060), rate: { num: "195", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.nb.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick non-refundable tax credits (NB428 Part B, line 61500)",
    citation: { ...NB428, section: "NB Income Tax Act ss. 16-31", excerpt: "New Brunswick non-refundable tax credits [NB428 Part B \u2014 amounts multiplied by the 9.4% New Brunswick rate at line 48; donations at 9.4% and 17.95%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The donation rate above $200 is 17.95%, which is NOT New Brunswick's
    // 19.5% top bracket rate — the only province in this corpus where the two
    // differ. Taken from the form, not inferred from the bracket table.
    formula: partB({
      basicPersonal: 13396,
      ageMax: 6037,
      ageThreshold: 44945,
      spouseBase: 11550,
      pensionMax: 1e3,
      disability: 10010,
      disabilitySupplement: 5839,
      disabilityCareThreshold: 3420,
      medicalCeiling: 2798,
      creditRate: { num: "94", den: "1000" },
      donationTopRate: { num: "1795", den: "10000" }
    })
  },
  {
    id: "ca.nb.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax before the low-income reduction (NB428 line 76)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: 'Line 62 minus line 66 (if negative, enter "0") [NB428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // New Brunswick dividend tax credit, Worksheet NB428: 14% of the
    // grossed-up eligible dividend and 2.75% of the non-eligible.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule19("ca.nb.tax_on_taxable_income"), taxOnSplitIncome({ num: "39", den: "200" })]
    }, {
      kind: "add",
      args: [
        rule19("ca.nb.non_refundable_credits"),
        { kind: "mulRate", base: rule19("ca.federal.taxable_eligible_dividends"), rate: { num: "14", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule19("ca.federal.taxable_non_eligible_dividends"), rate: { num: "275", den: "10000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.nb.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick low-income tax reduction (NB428 line 86)",
    citation: { ...NB428, section: "NB Income Tax Act s. 22", excerpt: 'Basic reduction Claim $802 \u2026 Reduction for spouse or common-law partner Claim $802 \u2026 Reduction for an eligible dependant claimed on line 30400 of your return Claim $802 \u2026 Add lines 77 to 79. (maximum $1,604) \u2026 Adjusted family income \u2026 Base amount [$21,920] \u2026 Applicable rate [3%] \u2026 Line 80 minus line 85 (if negative, enter "0") [NB428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE $1,604 CAP IS NOT REDUNDANT. Three $802 claims total $2,406, so a
    // filer with both a spouse and an eligible dependant is cut back — though
    // in practice the two claims are close to mutually exclusive, since the
    // eligible dependant amount at line 30400 requires no cohabiting spouse.
    //
    // Measured on ADJUSTED FAMILY INCOME, so a one-earner couple loses the
    // reduction at the same income a single filer does, despite claiming
    // twice as much of it.
    formula: lowIncomeReduction({
      amounts: [money12(c7(802)), claim2(hasSpouse2, 802), claim2(fact17("hasEligibleDependant"), 802)],
      amountsCap: 1604,
      base: 21920,
      rate: { num: "3", den: "100" },
      taxRuleId: "ca.nb.tax_before_reduction"
    })
  },
  {
    id: "ca.nb.provincial_tax",
    version: 1,
    jurisdiction: "ca.nb",
    title: "New Brunswick tax (NB428 line 87, T1 line 42800)",
    citation: { ...NB428, section: "NB Income Tax Act s. 14", excerpt: "New Brunswick tax. Enter this amount on line 42800 of your return. [NB428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // All four are now handled: the political contribution, labour-sponsored
    // venture capital and small business investor, and provincial foreign tax
    // credits are ATTESTED through partCCredits, and the minimum tax carryover
    // is COMPUTED at 57%.
    formula: excess3(
      excess3(rule19("ca.nb.tax_before_reduction"), rule19("ca.nb.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "57", den: "100" })
    )
  }
];

// ../corpus-ca-federal/dist/rules/provincial/nova-scotia.js
var fact18 = (factId) => ({ kind: "fact", factId });
var rule20 = (ruleId) => ({ kind: "rule", ruleId });
var money13 = (cents2) => ({ kind: "money", cents: cents2 });
var claim3 = (cond, dollars) => ({ kind: "if", cond, then: money13(c7(dollars)), else: money13("0") });
var NS428 = {
  source: "Income Tax Act, R.S.N.S. 1989, c. 217; CRA form NS428 (5003-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/nova-scotia.html"
};
var novaScotiaRules = [
  {
    id: "ca.ns.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax on taxable income (NS428 Part A)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: "Nova Scotia tax on taxable income [NS428 Part A \u2014 8.79%, 14.95%, 16.67%, 17.5% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule20("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "879", den: "10000" } },
        { threshold: c7(30507), rate: { num: "1495", den: "10000" } },
        { threshold: c7(61015), rate: { num: "1667", den: "10000" } },
        { threshold: c7(95883), rate: { num: "175", den: "1000" } },
        { threshold: c7(154650), rate: { num: "21", den: "100" } }
      ]
    }
  },
  {
    id: "ca.ns.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia non-refundable tax credits (NS428 Part B, line 61500)",
    citation: { ...NS428, section: "NS Income Tax Act ss. 11-25", excerpt: "Nova Scotia non-refundable tax credits [NS428 Part B \u2014 amounts multiplied by the 8.79% Nova Scotia rate at line 47; donations at 8.79% and 21%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 11744,
      ageMax: 5734,
      ageThreshold: 30828,
      spouseBase: 12618,
      spouseMax: 11744,
      pensionMax: 1173,
      disability: 7341,
      disabilitySupplement: 3449,
      disabilityCareThreshold: 2346,
      medicalCeiling: 1637,
      creditRate: { num: "879", den: "10000" },
      donationTopRate: { num: "21", den: "100" }
    })
  },
  {
    id: "ca.ns.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax before the low-income reduction (NS428 line 64)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: 'Line 56 minus line 60 (if negative, enter "0") [NS428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nova Scotia dividend tax credit, Worksheet NS428: 8.85% of the
    // grossed-up eligible dividend and 1.5% of the non-eligible.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule20("ca.ns.tax_on_taxable_income"), taxOnSplitIncome({ num: "21", den: "100" })]
    }, {
      kind: "add",
      args: [
        rule20("ca.ns.non_refundable_credits"),
        { kind: "mulRate", base: rule20("ca.federal.taxable_eligible_dividends"), rate: { num: "885", den: "10000" }, round: "half-up" },
        { kind: "mulRate", base: rule20("ca.federal.taxable_non_eligible_dividends"), rate: { num: "15", den: "1000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.ns.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia low-income tax reduction (NS428 line 84)",
    citation: { ...NS428, section: "NS Income Tax Act s. 37", excerpt: "Basic reduction Claim $300 \u2026 Reduction for spouse or common-law partner Claim $300 \u2026 Reduction for an eligible dependant claimed on line 58160 Claim $300 \u2026 Add lines 71 to 73. (maximum $600) \u2026 Number of dependent children (do not include a child claimed on line 73) x $165 \u2026 Adjusted family income \u2026 Base amount [$15,000] \u2026 Applicable rate [5%] [NS428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE $600 CAP APPLIES ONLY TO THE FIRST THREE AMOUNTS. The per-child
    // $165 is added at line 75, AFTER the line 74 cap, so a family with
    // children can exceed $600 — a distinction the form's layout makes easy
    // to miss and which `amountsCap` therefore has to respect by excluding
    // the child amount from the capped total.
    formula: {
      kind: "add",
      args: [
        lowIncomeReduction({
          amounts: [money13(c7(300)), claim3(hasSpouse2, 300), claim3(fact18("hasEligibleDependant"), 300)],
          amountsCap: 600,
          base: 15e3,
          rate: { num: "5", den: "100" },
          taxRuleId: "ca.ns.tax_before_reduction"
        })
      ]
    }
  },
  {
    id: "ca.ns.provincial_tax",
    version: 1,
    jurisdiction: "ca.ns",
    title: "Nova Scotia tax (NS428 line 91, T1 line 42800)",
    citation: { ...NS428, section: "NS Income Tax Act s. 10", excerpt: "Nova Scotia tax. Enter this amount on line 42800 of your return. [NS428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The political contribution, labour-sponsored venture capital and
    // provincial foreign tax credits are ATTESTED through partCCredits; the
    // minimum tax carryover is COMPUTED at 57.5%.
    //
    // Still not modelled: the food bank tax credit for farmers.
    formula: excess3(
      excess3(rule20("ca.ns.tax_before_reduction"), rule20("ca.ns.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "575", den: "1000" })
    )
  }
];

// ../corpus-ca-federal/dist/rules/provincial/territories.js
var fact19 = (factId) => ({ kind: "fact", factId });
var rule21 = (ruleId) => ({ kind: "rule", ruleId });
var money14 = (cents2) => ({ kind: "money", cents: cents2 });
var NT428 = {
  source: "Income Tax Act, R.S.N.W.T. 1988, c. I-1; CRA form NT428 (5012-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/northwest-territories.html"
};
var NU428 = {
  source: "Nunavut Income Tax Act, S.Nu. 2001, c. 15; CRA form NU428 (5014-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/nunavut.html"
};
var YT428 = {
  source: "Income Tax Act, R.S.Y. 2002, c. 118; CRA form YT428 (5011-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/yukon.html"
};
var territoryRules = [
  // ── Northwest Territories ────────────────────────────────────────────────
  {
    id: "ca.nt.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories tax on taxable income (NT428 Part A)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.1", excerpt: "Northwest Territories tax on taxable income [NT428 Part A \u2014 5.9%, 8.6%, 12.2% and 14.05%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule21("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "59", den: "1000" } },
        { threshold: c7(51964), rate: { num: "86", den: "1000" } },
        { threshold: c7(103930), rate: { num: "122", den: "1000" } },
        { threshold: c7(168967), rate: { num: "1405", den: "10000" } }
      ]
    }
  },
  {
    id: "ca.nt.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories non-refundable tax credits (NT428 Part B, line 61500)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.2", excerpt: "Northwest Territories non-refundable tax credits [NT428 Part B \u2014 amounts multiplied by the 5.9% rate at line 46; donations at 5.9% and 14.05%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 17842,
      ageMax: 8727,
      ageThreshold: 45522,
      spouseBase: 17842,
      pensionMax: 1e3,
      disability: 14469,
      disabilitySupplement: 5914,
      disabilityCareThreshold: 3464,
      medicalCeiling: 2834,
      creditRate: { num: "59", den: "1000" },
      donationTopRate: { num: "1405", den: "10000" }
    })
  },
  {
    id: "ca.nt.provincial_tax",
    version: 1,
    jurisdiction: "ca.nt",
    title: "Northwest Territories tax (NT428, T1 line 42800)",
    citation: { ...NT428, section: "NWT Income Tax Act s. 2.1", excerpt: "Northwest Territories tax. Enter this amount on line 42800 of your return. [NT428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NWT dividend tax credit: 11.5% eligible, 6% non-eligible.
    // The political contribution and provincial foreign tax credits are
    // ATTESTED through partCCredits; the minimum tax carryover is COMPUTED at
    // 45%.
    //
    // Still not modelled: the NWT cost of living tax credit.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule21("ca.nt.tax_on_taxable_income"), taxOnSplitIncome({ num: "281", den: "2000" })]
    }, {
      kind: "add",
      args: [
        rule21("ca.nt.non_refundable_credits"),
        { kind: "mulRate", base: rule21("ca.federal.taxable_eligible_dividends"), rate: { num: "115", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule21("ca.federal.taxable_non_eligible_dividends"), rate: { num: "6", den: "100" }, round: "half-up" },
        // Part C: the minimum tax carryover at this jurisdiction's own
        // percentage of federal line 40427, plus the attested political,
        // labour-sponsored and provincial foreign tax credits.
        partCCredits({ num: "45", den: "100" })
      ]
    })
  },
  // ── Nunavut ──────────────────────────────────────────────────────────────
  {
    id: "ca.nu.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut tax on taxable income (NU428 Part A)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 2", excerpt: "Nunavut tax on taxable income [NU428 Part A \u2014 4%, 7%, 9% and 11.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule21("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "4", den: "100" } },
        { threshold: c7(54707), rate: { num: "7", den: "100" } },
        { threshold: c7(109413), rate: { num: "9", den: "100" } },
        { threshold: c7(177881), rate: { num: "115", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.nu.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut non-refundable tax credits (NU428 Part B, line 61500)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 3", excerpt: "Nunavut non-refundable tax credits [NU428 Part B \u2014 amounts multiplied by the 4% rate at line 47; donations at 4% and 11.5%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 19274,
      ageMax: 12303,
      ageThreshold: 45522,
      spouseBase: 19274,
      pensionMax: 2e3,
      disability: 16405,
      disabilitySupplement: 5914,
      disabilityCareThreshold: 3464,
      medicalCeiling: 2834,
      creditRate: { num: "4", den: "100" },
      donationTopRate: { num: "115", den: "1000" }
    })
  },
  {
    id: "ca.nu.provincial_tax",
    version: 1,
    jurisdiction: "ca.nu",
    title: "Nunavut tax (NU428, T1 line 42800)",
    citation: { ...NU428, section: "Nunavut Income Tax Act s. 2", excerpt: "Tax credit for volunteer firefighters and search and rescue volunteers Claim $722 \u2026 Nunavut tax. Enter this amount on line 42800 of your return. [NU428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nunavut dividend tax credit: 5.51% eligible, 2.61% non-eligible.
    //
    // The $722 volunteer firefighter and search-and-rescue credit is claimed
    // in PART C against tax, not as a Part B amount, so it is worth its full
    // face value rather than 4% of it.
    //
    // All three are now handled: the political contribution and provincial
    // foreign tax credits are ATTESTED through partCCredits, and the minimum
    // tax carryover is COMPUTED at Nunavut's 45%.
    formula: excess3(
      excess3({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come
        // off, which is how eleven of the twelve forms order it.
        args: [rule21("ca.nu.tax_on_taxable_income"), taxOnSplitIncome({ num: "23", den: "200" })]
      }, {
        kind: "add",
        args: [
          rule21("ca.nu.non_refundable_credits"),
          { kind: "mulRate", base: rule21("ca.federal.taxable_eligible_dividends"), rate: { num: "551", den: "10000" }, round: "half-up" },
          { kind: "mulRate", base: rule21("ca.federal.taxable_non_eligible_dividends"), rate: { num: "261", den: "10000" }, round: "half-up" },
          // Part C: the minimum tax carryover at this jurisdiction's own
          // percentage of federal line 40427, plus the attested political,
          // labour-sponsored and provincial foreign tax credits.
          partCCredits({ num: "45", den: "100" })
        ]
      }),
      // Same 200-hour test as the federal credit, and for the same reason the
      // hours of the two kinds are ADDED rather than tested separately.
      {
        kind: "if",
        cond: {
          kind: "cmp",
          op: "ge",
          left: { kind: "add", args: [fact19("volunteerFirefighterHours"), fact19("searchAndRescueVolunteerHours")] },
          right: { kind: "int", value: "200" }
        },
        then: money14(c7(722)),
        else: money14("0")
      }
    )
  },
  // ── Yukon ────────────────────────────────────────────────────────────────
  {
    id: "ca.yt.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon tax on taxable income (YT428 Part A)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 4", excerpt: "Yukon tax on taxable income [YT428 Part A \u2014 6.4%, 9%, 10.9%, 12.8% and 15%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule21("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "64", den: "1000" } },
        { threshold: c7(57375), rate: { num: "9", den: "100" } },
        { threshold: c7(114750), rate: { num: "109", den: "1000" } },
        { threshold: c7(177882), rate: { num: "128", den: "1000" } },
        { threshold: c7(5e5), rate: { num: "15", den: "100" } }
      ]
    }
  },
  {
    id: "ca.yt.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon non-refundable tax credits (YT428 Part B, line 61500)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 6", excerpt: "Basic personal amount (amount from line 30000 of your return) (maximum $16,129) \u2026 Age amount (amount from line 30100 of your return) (maximum $9,028) \u2026 Spouse or common-law partner amount (amount from line 30300 of your return) \u2026 Pension income amount (amount from line 31400 of your return) (maximum $2,000) [YT428 Part B]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NOT the shared builder. Yukon states no amounts of its own — every line
    // reads "amount from line NNNNN of your return", so the FEDERAL amounts
    // carry across, including the s. 118(1.1) basic-personal-amount phase-out
    // and the s. 118(2) age phase-out. The stated maxima are exactly the
    // federal maxima, so they bind only if a federal amount ever exceeds them.
    formula: {
      kind: "add",
      args: [
        {
          kind: "mulRate",
          base: {
            kind: "add",
            args: [
              { kind: "min", args: [money14(c7(16129)), rule21("ca.federal.basic_personal_amount")] },
              { kind: "min", args: [money14(c7(9028)), rule21("ca.federal.age_amount")] },
              { kind: "if", cond: hasSpouse2, then: rule21("ca.federal.spouse_amount"), else: money14("0") },
              // Line 58160 "amount from line 30400 of your return" — Yukon
              // takes the federal eligible dependant amount too, which
              // already carries its own no-spouse gate.
              rule21("ca.federal.eligible_dependant_amount"),
              { kind: "min", args: [money14(c7(2e3)), rule21("ca.federal.pension_income_amount")] },
              rule21("ca.federal.disability_amount"),
              rule21("ca.federal.cpp_ei_premium_amount"),
              // Lines 58170, 58180 and 58189 read "amount from line 30425 /
              // 30450 / 30500 of your return", so Yukon takes the FEDERAL
              // caregiver amounts rather than computing its own — which is
              // why it ignores the attested provincial caregiver facts the
              // other eleven jurisdictions use.
              rule21("ca.federal.canada_caregiver_amount_spouse_or_dependant"),
              rule21("ca.federal.canada_caregiver_amount_other_dependants"),
              rule21("ca.federal.canada_caregiver_amount_infirm_children"),
              // 58480, 58600, 58640 — these Yukon states in its own right,
              // so they use the provincial attested facts like everywhere else.
              fact19("provincialDisabilityTransferredAmount"),
              fact19("provincialTuitionTransferredAmount"),
              fact19("provincialAmountsTransferredFromSpouse"),
              // Line 21. THE ONLY 428 IN CANADA THAT CARRIES THE CANADA
              // EMPLOYMENT AMOUNT. Every other province's Part B omits it,
              // which is exactly why it was missed here first: the shared
              // builder has no such line. Worth $94.14 of Yukon tax to any
              // employee, at every income.
              rule21("ca.federal.canada_employment_amount"),
              rule21("ca.federal.student_loan_interest_amount"),
              rule21("ca.federal.tuition_amount"),
              excess3(fact19("medicalExpenses"), {
                kind: "min",
                args: [
                  money14(c7(2834)),
                  { kind: "mulRate", base: rule21("ca.federal.net_income"), rate: { num: "3", den: "100" }, round: "half-up" }
                ]
              })
            ]
          },
          rate: { num: "64", den: "1000" },
          round: "half-up"
        },
        {
          kind: "mulRate",
          base: { kind: "min", args: [money14(c7(200)), rule21("ca.federal.total_gifts")] },
          rate: { num: "64", den: "1000" },
          round: "half-up"
        },
        {
          kind: "mulRate",
          base: excess3(rule21("ca.federal.total_gifts"), money14(c7(200))),
          rate: { num: "128", den: "1000" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.yt.provincial_tax",
    version: 1,
    jurisdiction: "ca.yt",
    title: "Yukon tax (YT428, T1 line 42800)",
    citation: { ...YT428, section: "Yukon Income Tax Act s. 4", excerpt: "Yukon tax. Enter this amount on line 42800 of your return. [YT428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Yukon dividend tax credit: 12.02% eligible, 0.67% non-eligible.
    //
    // Not modelled: the Yukon First Nations income tax credit (Form YT432),
    // which can be substantial for a resident of a self-governing First
    // Nation's settlement land; the political contribution credit; the
    // small business investment and research credits; the children's fitness
    // and arts credits. The provincial foreign tax credit, the political
    // contribution credit and the minimum tax carryover ARE now modelled —
    // the carryover at 44.14%, which is Yukon's line 40427 percentage. The
    // 43.9% that appears elsewhere on the form is the T691 additional tax for
    // minimum tax purposes, a different line.
    // CONDITIONAL REFUSAL for a settlement-land resident. Form YT432 abates
    // BOTH Yukon and federal tax under the Yukon First Nations self-government
    // and personal income tax agreements, as a SHARE of tax rather than a
    // fixed amount, and this corpus models neither share. The credit can be a
    // large fraction of the whole liability, so reporting a Yukon figure
    // computed as though it did not exist would be a plausible wrong number of
    // exactly the kind this engine refuses to emit.
    //
    // Fires only for a filer who says they qualify; no ordinary Yukon return
    // is affected.
    formula: {
      kind: "if",
      cond: fact19("isYukonFirstNationsSettlementLandResident"),
      then: {
        kind: "unsupported",
        reason: "A citizen of a self-governing Yukon First Nation who resides on that First Nation's settlement land claims the Yukon First Nations income tax credit at line 63860 of Form YT428, computed on Form YT432. The credit implements the personal income tax sharing arrangements in the First Nation's self-government agreement and abates a share of BOTH Yukon and federal tax; this corpus models neither share, and the amount can be a large fraction of the total liability rather than a marginal credit.",
        authority: {
          url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/yt432.html",
          cite: "CRA Form YT432, Yukon First Nations Income Tax Credit",
          needed: "Model Form YT432. The credit is a stated share of Yukon tax plus a share of federal tax, both set by the individual First Nation's personal income tax agreement, so the shares must be pinned per First Nation rather than as a single territorial parameter."
        }
      },
      else: excess3({
        kind: "add",
        // Line 61510 joins tax on taxable income BEFORE the credits come
        // off, which is how eleven of the twelve forms order it.
        args: [rule21("ca.yt.tax_on_taxable_income"), taxOnSplitIncome({ num: "3", den: "20" })]
      }, {
        kind: "add",
        args: [
          rule21("ca.yt.non_refundable_credits"),
          { kind: "mulRate", base: rule21("ca.federal.taxable_eligible_dividends"), rate: { num: "1202", den: "10000" }, round: "half-up" },
          { kind: "mulRate", base: rule21("ca.federal.taxable_non_eligible_dividends"), rate: { num: "67", den: "10000" }, round: "half-up" },
          // Part C: the minimum tax carryover at this jurisdiction's own
          // percentage of federal line 40427, plus the attested political,
          // labour-sponsored and provincial foreign tax credits.
          partCCredits({ num: "4414", den: "10000" })
        ]
      })
    }
  }
];

// ../corpus-ca-federal/dist/rules/provincial/atlantic.js
var fact20 = (factId) => ({ kind: "fact", factId });
var rule22 = (ruleId) => ({ kind: "rule", ruleId });
var money15 = (cents2) => ({ kind: "money", cents: cents2 });
var claim4 = (cond, dollars) => ({ kind: "if", cond, then: money15(c7(dollars)), else: money15("0") });
var PE428 = {
  source: "Income Tax Act, R.S.P.E.I. 1988, c. I-1; CRA form PE428 (5002-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/prince-edward-island.html"
};
var NL428 = {
  source: "Income Tax Act, 2000, S.N.L. 2000, c. I-1.1; CRA form NL428 (5001-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/newfoundland-labrador.html"
};
var atlanticRules = [
  // ── Prince Edward Island ─────────────────────────────────────────────────
  {
    id: "ca.pe.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax on taxable income (PE428 Part A)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: "Prince Edward Island tax on taxable income [PE428 Part A \u2014 9.5%, 13.47%, 16.6%, 17.62% and 19%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule22("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "95", den: "1000" } },
        { threshold: c7(33328), rate: { num: "1347", den: "10000" } },
        { threshold: c7(64656), rate: { num: "166", den: "1000" } },
        { threshold: c7(105e3), rate: { num: "1762", den: "10000" } },
        { threshold: c7(14e4), rate: { num: "19", den: "100" } }
      ]
    }
  },
  {
    id: "ca.pe.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island non-refundable tax credits (PE428 Part B, line 61500)",
    citation: { ...PE428, section: "PEI Income Tax Act ss. 9-24", excerpt: "Prince Edward Island non-refundable tax credits [PE428 Part B \u2014 amounts multiplied by the 9.5% rate at line 49; donations at 9.5% and 19%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 14650,
      ageMax: 6510,
      ageThreshold: 36600,
      spouseBase: 13687,
      pensionMax: 1e3,
      disability: 6890,
      disabilitySupplement: 4019,
      disabilityCareThreshold: 2354,
      medicalCeiling: 1678,
      creditRate: { num: "95", den: "1000" },
      donationTopRate: { num: "19", den: "100" }
    })
  },
  {
    id: "ca.pe.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax before the low-income reduction (PE428)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: 'Line 62 minus line 66 (if negative, enter "0") [PE428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // PEI dividend tax credit: 10.5% eligible, 1.3% non-eligible.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule22("ca.pe.tax_on_taxable_income"), taxOnSplitIncome({ num: "19", den: "100" })]
    }, {
      kind: "add",
      args: [
        rule22("ca.pe.non_refundable_credits"),
        { kind: "mulRate", base: rule22("ca.federal.taxable_eligible_dividends"), rate: { num: "105", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule22("ca.federal.taxable_non_eligible_dividends"), rate: { num: "13", den: "1000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.pe.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island low-income tax reduction (PE428)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 25", excerpt: "Basic reduction Claim $350 \u2026 Age reduction for self (if you were born in 1960 or earlier) Claim $250 \u2026 Reduction for spouse or common-law partner \u2026 Claim $350 \u2026 Age reduction for spouse or common-law partner \u2026 Claim $250 \u2026 Reduction for an eligible dependant claimed on line 58160 Claim $350 \u2026 Number of dependent children \u2026 x $300 \u2026 Base amount [$22,650] \u2026 Applicable rate [5%] [PE428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NO CAP, unlike New Brunswick's $1,604 and Nova Scotia's $600, and two
    // of the six amounts are age-based — the only province that gives a
    // low-income reduction extra for being old rather than only for having
    // dependants.
    formula: lowIncomeReduction({
      amounts: [
        money15(c7(350)),
        //                                                     basic
        claim4(fact20("isAge65OrOlder"), 250),
        //                                age, self
        claim4(hasSpouse2, 350),
        //                                             spouse
        claim4({ kind: "and", args: [hasSpouse2, fact20("spouseIsAge65OrOlder")] }, 250),
        // age, spouse
        claim4(fact20("hasEligibleDependant"), 350),
        //                          eligible dependant
        { kind: "mulInt", base: money15(c7(300)), count: fact20("numDependentChildrenUnder19") }
      ],
      base: 22650,
      rate: { num: "5", den: "100" },
      taxRuleId: "ca.pe.tax_before_reduction"
    })
  },
  {
    id: "ca.pe.provincial_tax",
    version: 1,
    jurisdiction: "ca.pe",
    title: "Prince Edward Island tax (PE428, T1 line 42800)",
    citation: { ...PE428, section: "PEI Income Tax Act s. 8", excerpt: "Prince Edward Island tax. Enter this amount on line 42800 of your return. [PE428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // All three are now handled: the political contribution and provincial
    // foreign tax credits are ATTESTED through partCCredits, and the minimum
    // tax carryover is COMPUTED at PEI's 57.5%.
    formula: excess3(
      excess3(rule22("ca.pe.tax_before_reduction"), rule22("ca.pe.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "575", den: "1000" })
    )
  },
  // ── Newfoundland and Labrador ────────────────────────────────────────────
  {
    id: "ca.nl.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax on taxable income (NL428 Part A)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: "Newfoundland and Labrador tax on taxable income [NL428 Part A \u2014 eight bands from 8.7% to 21.8%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // EIGHT BANDS, the most of any Canadian jurisdiction, with the top rate
    // reached only above $1,128,858.
    formula: {
      kind: "brackets",
      base: rule22("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "87", den: "1000" } },
        { threshold: c7(44192), rate: { num: "145", den: "1000" } },
        { threshold: c7(88382), rate: { num: "158", den: "1000" } },
        { threshold: c7(157792), rate: { num: "178", den: "1000" } },
        { threshold: c7(220910), rate: { num: "198", den: "1000" } },
        { threshold: c7(282214), rate: { num: "208", den: "1000" } },
        { threshold: c7(564429), rate: { num: "213", den: "1000" } },
        { threshold: c7(1128858), rate: { num: "218", den: "1000" } }
      ]
    }
  },
  {
    id: "ca.nl.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador non-refundable tax credits (NL428 Part B, line 61500)",
    citation: { ...NL428, section: "Income Tax Act, 2000 ss. 7-20", excerpt: "Newfoundland and Labrador non-refundable tax credits [NL428 Part B \u2014 amounts multiplied by the 8.7% rate at line 57; donations at 8.7% and 21.8%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: partB({
      basicPersonal: 11067,
      ageMax: 7064,
      ageThreshold: 38712,
      spouseBase: 9948,
      pensionMax: 1e3,
      disability: 7467,
      disabilitySupplement: 3514,
      disabilityCareThreshold: 2987,
      medicalCeiling: 2410,
      creditRate: { num: "87", den: "1000" },
      donationTopRate: { num: "218", den: "1000" }
    })
  },
  {
    id: "ca.nl.tax_before_reduction",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax before the low-income reduction (NL428)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: 'Line 70 minus line 74 (if negative, enter "0") [NL428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NL dividend tax credit: 6.3% eligible, 3.2% non-eligible. Note the
    // eligible rate is only twice the non-eligible one, where most
    // jurisdictions have a much wider spread.
    formula: excess3({
      kind: "add",
      // Line 61510 joins tax on taxable income BEFORE the credits come off,
      // which is how eleven of the twelve forms order it.
      args: [rule22("ca.nl.tax_on_taxable_income"), taxOnSplitIncome({ num: "109", den: "500" })]
    }, {
      kind: "add",
      args: [
        rule22("ca.nl.non_refundable_credits"),
        { kind: "mulRate", base: rule22("ca.federal.taxable_eligible_dividends"), rate: { num: "63", den: "1000" }, round: "half-up" },
        { kind: "mulRate", base: rule22("ca.federal.taxable_non_eligible_dividends"), rate: { num: "32", den: "1000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.nl.low_income_tax_reduction",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador low-income tax reduction (NL428)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 21", excerpt: "Basic reduction Claim $997 \u2026 Reduction for spouse or common-law partner Claim $557 \u2026 Reduction for an eligible dependant claimed on line 58160 Claim $557 \u2026 Add lines 95 to 97. (maximum $1,554) \u2026 If you claimed an amount on line 96 or line 97, enter $40,460; if not, enter $23,928. \u2026 Applicable rate [16%] [NL428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE THRESHOLD MOVES, NOT THE RATE. $23,928 for a filer claiming neither
    // a spouse nor an eligible dependant, $40,460 for one who claims either.
    // That is a step in the parameter itself, so the whole taper shifts right
    // by $16,532 — worth far more than the $557 amount that triggers it.
    //
    // Written with an explicit `if` rather than through lowIncomeReduction,
    // which takes a fixed base.
    formula: {
      kind: "min",
      args: [
        rule22("ca.nl.tax_before_reduction"),
        excess3({
          kind: "min",
          args: [
            money15(c7(1554)),
            {
              kind: "add",
              args: [money15(c7(997)), claim4(hasSpouse2, 557), claim4(fact20("hasEligibleDependant"), 557)]
            }
          ]
        }, {
          kind: "mulRate",
          base: excess3(adjustedFamilyIncome, {
            kind: "if",
            cond: { kind: "or", args: [hasSpouse2, fact20("hasEligibleDependant")] },
            then: money15(c7(40460)),
            else: money15(c7(23928))
          }),
          rate: { num: "16", den: "100" },
          round: "half-up"
        })
      ]
    }
  },
  {
    id: "ca.nl.provincial_tax",
    version: 1,
    jurisdiction: "ca.nl",
    title: "Newfoundland and Labrador tax (NL428, T1 line 42800)",
    citation: { ...NL428, section: "Income Tax Act, 2000 s. 6", excerpt: "Newfoundland and Labrador tax. Enter this amount on line 42800 of your return. [NL428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The political contribution, venture capital and provincial foreign tax
    // credits are ATTESTED through partCCredits; the minimum tax carryover is
    // COMPUTED at Newfoundland's 60%.
    //
    // Still not modelled: the direct equity and resort property investment
    // credits.
    formula: excess3(
      excess3(rule22("ca.nl.tax_before_reduction"), rule22("ca.nl.low_income_tax_reduction")),
      // Part C credits, subtracted after the reduction as the form does.
      partCCredits({ num: "60", den: "100" })
    )
  }
];

// ../corpus-ca-federal/dist/rules/provincial/index.js
var fact21 = (factId) => ({ kind: "fact", factId });
var rule23 = (ruleId) => ({ kind: "rule", ruleId });
var provincialDispatchRules = [
  {
    id: "ca.provincial_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Provincial or territorial tax (T1 line 42800)",
    citation: {
      source: "CRA form 5006-R (2025) Step 6; provincial and territorial Forms 428",
      section: "T1 line 42800",
      url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html",
      excerpt: 'Provincial or territorial tax (attach Form 428, even if the result is "0") 42800 [T1 Step 6, an addend of line 43500 Total payable]'
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: {
      kind: "match",
      on: fact21("province"),
      cases: [
        { when: "AB", value: rule23("ca.ab.provincial_tax") },
        { when: "BC", value: rule23("ca.bc.provincial_tax") },
        { when: "MB", value: rule23("ca.mb.provincial_tax") },
        { when: "NB", value: rule23("ca.nb.provincial_tax") },
        { when: "NL", value: rule23("ca.nl.provincial_tax") },
        { when: "NS", value: rule23("ca.ns.provincial_tax") },
        { when: "NT", value: rule23("ca.nt.provincial_tax") },
        { when: "NU", value: rule23("ca.nu.provincial_tax") },
        { when: "ON", value: rule23("ca.on.provincial_tax") },
        { when: "PE", value: rule23("ca.pe.provincial_tax") },
        { when: "SK", value: rule23("ca.sk.provincial_tax") },
        { when: "YT", value: rule23("ca.yt.provincial_tax") },
        {
          when: "QC",
          value: {
            kind: "unsupported",
            reason: "Quebec levies its personal income tax through a separate provincial return (form TP-1) filed with Revenu Qu\xE9bec, not through T1 line 42800. There is no Form QC428 and no line 42800 amount for a Quebec resident, which is precisely why the federal Quebec abatement under ITA s. 120(2) exists \u2014 and this corpus does compute that, as ca.federal.quebec_abatement. Reporting nil here would understate a Quebec filer's total tax while looking like a valid answer.",
            authority: {
              url: "https://www.revenuquebec.ca/en/citizens/income-tax-return/",
              cite: "Revenu Qu\xE9bec, Income Tax Return (TP-1)",
              needed: "Model the TP-1 as its own corpus with its own rules and parameters. It is a different return with different brackets, credits and definitions, not a Form 428 variant, so nothing in this file could be parameterised to produce it."
            }
          }
        }
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/provincial/ontario.js
var fact22 = (factId) => ({ kind: "fact", factId });
var rule24 = (ruleId) => ({ kind: "rule", ruleId });
var money16 = (cents2) => ({ kind: "money", cents: cents2 });
var ON428 = {
  source: "Ontario Taxation Act, 2007, S.O. 2007, c. 11, Sch. A; CRA form ON428 (5006-C, 2025)",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package/ontario.html"
};
var ontarioRules = [
  {
    id: "ca.on.tax_on_taxable_income",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax on taxable income (ON428 Part A)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 6", excerpt: "Ontario tax on taxable income [ON428 Part A, five bands: 5.05%, 9.15%, 11.16%, 12.16%, 13.16%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // accumulate "exact" for the same reason as the federal table: CRA's
    // printed cumulative column reconciles only under exact accumulation.
    // Ontario's third band prints $7,510.09; per-band rounding gives .08.
    formula: {
      kind: "brackets",
      base: rule24("ca.federal.taxable_income"),
      accumulate: "exact",
      table: [
        { threshold: "0", rate: { num: "505", den: "10000" } },
        { threshold: c7(52886), rate: { num: "915", den: "10000" } },
        { threshold: c7(105775), rate: { num: "1116", den: "10000" } },
        { threshold: c7(15e4), rate: { num: "1216", den: "10000" } },
        { threshold: c7(22e4), rate: { num: "1316", den: "10000" } }
      ]
    }
  },
  {
    id: "ca.on.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario non-refundable tax credits (ON428 Part B, line 61500)",
    citation: { ...ON428, section: "Taxation Act, 2007, ss. 9-21", excerpt: "Ontario non-refundable tax credits [ON428 Part B \u2014 amounts totalled at line 44 and multiplied by the 5.05% Ontario rate at line 45; donations are credited separately at 5.05% and 11.16%]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Ontario mirrors the federal Part B shape but with its OWN amounts and
    // its own 5.05% rate — none of the federal figures carries over. The
    // spouse amount has a base of $11,905 and a MAXIMUM CLAIM of $10,823,
    // which are different numbers doing different jobs: the base is reduced by
    // the spouse's income, and the result is then capped.
    //
    // The spouse amount is GATED on actually having a spouse. Without the
    // gate a single filer, whose spouseNetIncome defaults to 0, collects the
    // full $10,823 — worth $546.56 of Ontario credit, and it cascades into the
    // surtax because the surtax is computed on tax AFTER credits. Caught by
    // the TaxTips comparison, which showed our surtax short by ~$306 at two
    // different incomes: 0.56 x $546.56 is $306.07, and 56% is the combined
    // marginal surtax rate above the second tier. The gate now lives in the
    // shared builder, so no province can omit it.
    //
    // Donations get 11.16% above $200 — Ontario's top marginal rate, not its
    // 5.05% credit rate.
    formula: partB({
      basicPersonal: 12747,
      ageMax: 6223,
      ageThreshold: 46330,
      spouseBase: 11905,
      spouseMax: 10823,
      pensionMax: 1762,
      disability: 10298,
      disabilitySupplement: 6007,
      disabilityCareThreshold: 3518,
      medicalCeiling: 2885,
      creditRate: { num: "505", den: "10000" },
      donationTopRate: { num: "1116", den: "10000" },
      // Ontario has no line 58600 and no line 58200: its Form 428 carries no
      // tuition transfer from a child, and folds the infirm-dependant amount
      // into the single combined Ontario caregiver amount at line 58185.
      hasTuitionTransferFromChild: false,
      hasSeparateInfirmDependantLine: false
    })
  },
  {
    id: "ca.on.tax_before_surtax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax before surtax (ON428 line 53)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 6", excerpt: 'Line 51 minus line 52 (if negative, enter "0") [ON428 Part C]' },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: excess3(rule24("ca.on.tax_on_taxable_income"), rule24("ca.on.non_refundable_credits"))
  },
  {
    id: "ca.on.surtax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario surtax (ON428 lines 63-68)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 3", excerpt: "Complete lines 66 to 68 if the amount on line 65 is more than $5,710 \u2026 (Line 65 \u2212 $5,710) \xD7 20% \u2026 (Line 65 \u2212 $7,307) \xD7 36% [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      tier1: { value: c7(5710), type: "money" },
      tier2: { value: c7(7307), type: "money" }
    },
    // TWO CUMULATIVE TIERS, not alternatives: above $7,307 both apply, so the
    // marginal surtax rate there is 56%, not 36%. Reading them as a choice —
    // which the layout invites — would understate a high-income Ontario return
    // substantially.
    //
    // Computed on line 65, which is tax BEFORE the dividend tax credit.
    formula: {
      kind: "add",
      args: [
        { kind: "mulRate", base: excess3(rule24("ca.on.tax_before_surtax"), { kind: "param", name: "tier1" }), rate: { num: "20", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: excess3(rule24("ca.on.tax_before_surtax"), { kind: "param", name: "tier2" }), rate: { num: "36", den: "100" }, round: "half-up" }
      ]
    }
  },
  {
    id: "ca.on.tax_reduction",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax reduction (ON428 lines 74-80)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 7", excerpt: 'Basic reduction \u2026 Reduction for dependent children born in 2007 or later: Number of dependent children \xD7 $544 \u2026 Amount from line 77 above \xD7 2 \u2026 Line 78 minus line 79 (if negative, enter "0") [ON428 Part C]' },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      basicReduction: { value: c7(294), type: "money" },
      perChild: { value: c7(544), type: "money" }
    },
    // IT WORKS BACKWARDS. The reduction is TWICE the reduction amount LESS the
    // tax otherwise payable — so it is largest at zero tax and falls to nil
    // once tax reaches twice the amount. It cannot exceed the tax, because
    // line 81 floors at nil.
    //
    // Only the higher-income spouse may claim the child amounts; no fact
    // expresses which spouse is higher for this purpose beyond spouseNetIncome,
    // so the children are counted for whoever files. Stated, not hidden.
    formula: {
      kind: "min",
      args: [
        rule24("ca.on.tax_after_dividend_credit"),
        excess3({
          kind: "mulRate",
          base: {
            kind: "add",
            args: [
              { kind: "param", name: "basicReduction" },
              { kind: "mulInt", base: { kind: "param", name: "perChild" }, count: fact22("numDependantsUnder19") },
              { kind: "mulInt", base: { kind: "param", name: "perChild" }, count: fact22("numChildrenWithDisabilityCert") }
            ]
          },
          rate: { num: "2", den: "1" },
          round: "half-up"
        }, rule24("ca.on.tax_after_dividend_credit"))
      ]
    }
  },
  {
    id: "ca.on.tax_after_dividend_credit",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax after surtax and the dividend tax credit (ON428 line 71)",
    citation: { ...ON428, section: "Taxation Act, 2007, ss. 3, 20", excerpt: "Line 62 plus line 68 \u2026 minus the Ontario dividend tax credit [ON428 Part C lines 69-71]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Ontario dividend tax credit rates, Taxation Act s. 20: 10% of the
    // grossed-up eligible dividend and 2.9863% of the non-eligible. Literals
    // rather than named parameters — mulRate takes a RateLit and
    // RuleParameter carries only money/int/bool/enum.
    //
    // The surtax is added BEFORE this credit is taken off, which is why the
    // two are separate rules in this order rather than one expression.
    formula: excess3({ kind: "add", args: [rule24("ca.on.tax_before_surtax"), rule24("ca.on.surtax")] }, {
      kind: "add",
      args: [
        { kind: "mulRate", base: rule24("ca.federal.taxable_eligible_dividends"), rate: { num: "10", den: "100" }, round: "half-up" },
        { kind: "mulRate", base: rule24("ca.federal.taxable_non_eligible_dividends"), rate: { num: "29863", den: "1000000" }, round: "half-up" }
      ]
    })
  },
  {
    id: "ca.on.health_premium",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario health premium (ON428 line 89)",
    citation: { ...ON428, section: "Taxation Act, 2007, s. 2.2", excerpt: "Ontario health premium [ON428 line 89 chart: nil to $20,000; 6% of the excess to a $300 plateau; 6% to $450; 25% to $600; 25% to $750; 25% to a $900 maximum]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // NOT A TAX ON INCOME in any ordinary sense: six flat plateaus joined by
    // short phase-in ramps, added AFTER every reduction and credit. A filer
    // whose Ontario tax is nil still pays it, which is why it sits outside the
    // max0 in `provincial_tax` rather than inside it.
    //
    // Expressed as a plateau plus a ramp rather than a bracket table, because
    // that is what it is — the ramps are 6% and 25%, and between them the
    // amount does not move at all.
    formula: (() => {
      const ti = rule24("ca.federal.taxable_income");
      const ramp = (from, rate, base) => ({
        kind: "add",
        args: [
          money16(c7(base)),
          { kind: "mulRate", base: excess3(ti, money16(c7(from))), rate: { num: rate[0], den: rate[1] }, round: "half-up" }
        ]
      });
      const under = (limit, then, otherwise) => ({
        kind: "if",
        cond: { kind: "cmp", op: "le", left: ti, right: money16(c7(limit)) },
        then,
        else: otherwise
      });
      return under(2e4, money16("0"), under(25e3, ramp(2e4, ["6", "100"], 0), under(36e3, money16(c7(300)), under(38500, ramp(36e3, ["6", "100"], 300), under(48e3, money16(c7(450)), under(48600, ramp(48e3, ["25", "100"], 450), under(72e3, money16(c7(600)), under(72600, ramp(72e3, ["25", "100"], 600), under(2e5, money16(c7(750)), under(200600, ramp(2e5, ["25", "100"], 750), money16(c7(900))))))))))));
    })()
  },
  {
    id: "ca.on.lift_credit",
    version: 1,
    jurisdiction: "ca.on",
    title: "Low-income Individuals and Families Tax (LIFT) credit (Schedule ON428-A, line 62140)",
    citation: {
      ...ON428,
      section: "Taxation Act, 2007, s. etc.; CRA Schedule ON428-A (5006-A, 2025)",
      excerpt: 'Amount from line 10100 of your return plus line 10400 \u2026 multiplied by the percentage from line 4 (maximum $875) \u2026 Individual income threshold [$32,500] \u2026 Applicable rate [5%] \u2026 Line 14 minus line 19 (if negative, enter "0"). Enter this amount on line 62140 of your Form ON428. [Schedule ON428-A Part A]'
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      maxCredit: { value: c7(875), type: "money" },
      individualThreshold: { value: c7(32500), type: "money" },
      familyThreshold: { value: c7(65e3), type: "money" }
    },
    // A NON-REFUNDABLE credit that can wipe out Ontario tax entirely for a
    // low-income worker, which is why omitting it showed up immediately: at
    // $30,000 of employment income the whole $871 of Ontario tax vanished,
    // leaving only the health premium. That was the single failing checkpoint
    // in the first TaxTips comparison of this file.
    //
    // The maximum is 5.05% of EMPLOYMENT income (lines 10100 + 10400) capped
    // at $875 — so it is keyed to working income, not total income, and a
    // pensioner with the same net income gets nothing.
    //
    // Schedule ON428-A Part B, for a filer with a spouse, reduces by the
    // GREATER of the individual and family excesses rather than the sum.
    //
    // Adjusted net income here adds back the UCCB and RDSP repayments and
    // removes UCCB and RDSP income. None is modelled or expressible, so net
    // income is an exact proxy on every return this corpus can express.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "min",
          args: [
            { kind: "param", name: "maxCredit" },
            {
              kind: "mulRate",
              base: { kind: "add", args: [fact22("employmentIncome"), fact22("selfEmploymentIncome")] },
              rate: { num: "505", den: "10000" },
              round: "half-up"
            }
          ]
        },
        right: {
          kind: "mulRate",
          base: {
            kind: "if",
            cond: {
              kind: "or",
              args: [
                { kind: "cmp", op: "eq", left: fact22("maritalStatus"), right: { kind: "enum", value: "married" } },
                { kind: "cmp", op: "eq", left: fact22("maritalStatus"), right: { kind: "enum", value: "common-law" } }
              ]
            },
            // Part B: the GREATER of the two excesses, not their sum.
            then: {
              kind: "max",
              args: [
                excess3(rule24("ca.federal.net_income"), { kind: "param", name: "individualThreshold" }),
                excess3({ kind: "add", args: [rule24("ca.federal.net_income"), fact22("spouseNetIncome")] }, { kind: "param", name: "familyThreshold" })
              ]
            },
            else: excess3(rule24("ca.federal.net_income"), { kind: "param", name: "individualThreshold" })
          },
          rate: { num: "5", den: "100" },
          round: "half-up"
        }
      }
    }
  },
  {
    id: "ca.on.provincial_tax",
    version: 1,
    jurisdiction: "ca.on",
    title: "Ontario tax (ON428 line 90, T1 line 42800)",
    citation: { ...ON428, section: "Taxation Act, 2007", excerpt: "Ontario tax: Line 88 plus line 89. Enter this amount on line 42800 of your return. [ON428 Part C]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // The health premium is ADDED after the floor, not inside it — a filer
    // with nil Ontario tax still pays the premium.
    //
    // The provincial foreign tax credit (T2036) is ATTESTED through
    // partCCredits, the Ontario minimum tax carryover is COMPUTED at 24.63%,
    // and tax on split income is modelled above — added after the credits and
    // kept out of the surtax, as Ontario's form directs. The LIFT credit is
    // modelled too; leaving it out was the one failing checkpoint in the first
    // TaxTips comparison.
    //
    // Still not modelled: the community food program donation credit for
    // farmers.
    formula: {
      kind: "add",
      args: [
        excess3(
          excess3(excess3({
            kind: "add",
            // ONTARIO IS THE EXCEPTION ON TOSI, in two ways. Its line 54
            // comes AFTER the non-refundable credits (line 53 is already
            // net of them), so credits cannot absorb the split-income tax
            // — where eleven other forms put line 61510 before them and
            // let them. And line 64 SUBTRACTS it back out before the
            // surtax: Ontario does not charge surtax on split income.
            //
            // Both fall out of adding it here rather than inside
            // tax_after_dividend_credit, which is what the surtax reads.
            args: [rule24("ca.on.tax_after_dividend_credit"), taxOnSplitIncome({ num: "329", den: "2500" })]
          }, rule24("ca.on.tax_reduction")), rule24("ca.on.lift_credit")),
          // Part C credits go INSIDE the health premium, never against it.
          // The premium is added after every reduction and is not itself
          // reducible — a filer whose Ontario tax is nil still pays it — so
          // wrapping the whole sum would let a political contribution credit
          // erase part of a premium the province still charges.
          partCCredits({ num: "2463", den: "10000" })
        ),
        rule24("ca.on.health_premium")
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/non-refundable-credits.js
var fact23 = (factId) => ({ kind: "fact", factId });
var rule25 = (ruleId) => ({ kind: "rule", ruleId });
var money17 = (cents2) => ({ kind: "money", cents: cents2 });
var c8 = (dollars) => String(BigInt(dollars) * 100n);
var APPROPRIATE_PERCENTAGE = { num: "145", den: "1000" };
var atAppropriatePercentage = (amount) => ({
  kind: "mulRate",
  base: amount,
  rate: APPROPRIATE_PERCENTAGE,
  round: "half-up"
});
var BPA_BASE = c8(14538);
var BPA_SUPPLEMENT = c8(1591);
var BPA_PHASE_START = c8(177882);
var BPA_PHASE_WIDTH = c8(75532);
var nonRefundableCreditRules = [
  // ─────────────────────────── amounts ───────────────────────────
  {
    id: "ca.federal.basic_personal_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Basic personal amount, with the s. 118(1.1) phase-out (line 30000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(1.1)",
      section: "s. 118(1.1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "For the purposes of subsection (1), basic personal amount, of an individual for a taxation year, means the amount determined by the formula A + B where A is $12,298; and B is the amount determined by the formula C \u2212 D \xD7 E \u2026 E is (a) if the individual's income for the year is less than or equal to the first dollar amount for the year referred to in paragraph 117(2)(d), nil, and (b) in any other case, the lesser of 1 and the amount determined by the formula (H \u2212 I)/J\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Indexed figures, TY2025, from CRA's Federal Worksheet line 30000.
      base: { value: BPA_BASE, type: "money" },
      supplement: { value: BPA_SUPPLEMENT, type: "money" },
      phaseStart: { value: BPA_PHASE_START, type: "money" },
      phaseWidth: { value: BPA_PHASE_WIDTH, type: "money" }
    },
    // A + C − min(C, C x (income − I) / J)
    formula: {
      kind: "sub",
      left: {
        kind: "add",
        args: [{ kind: "param", name: "base" }, { kind: "param", name: "supplement" }]
      },
      right: {
        kind: "min",
        args: [
          { kind: "param", name: "supplement" },
          {
            kind: "mulDiv",
            a: { kind: "param", name: "supplement" },
            b: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule25("ca.federal.net_income"),
                right: { kind: "param", name: "phaseStart" }
              }
            },
            c: { kind: "param", name: "phaseWidth" },
            round: "half-up"
          }
        ]
      }
    }
  },
  {
    id: "ca.federal.spouse_amount",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Spouse or common-law partner amount (line 30300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 118(1)(a)",
      section: "para. 118(1)(a)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "\u2026in the case of an individual who at any time in the year is a married person or a person who is in a common-law partnership who supports the individual's spouse or common-law partner and is not living separate and apart from the spouse or common-law partner by reason of a breakdown of their marriage or common-law partnership, an amount equal to the total of \u2026 the basic personal amount of the individual for the year \u2026 minus the income of the individual's spouse or common-law partner for the year"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Available only to a married / common-law individual; the amount is the
    // BPA reduced dollar-for-dollar by the spouse's income, floored at nil.
    //
    // ELEMENT C WAS MISSING until 2026-08-03. The para. 118(1)(a) formula is
    // C + C.01 − C.1, and C adds $2,150 — indexed to $2,687 for TY2025, as
    // Schedule 5 line 2 states — where the spouse is dependent on the
    // individual by reason of mental or physical infirmity. Omitting it
    // understated the claim by $2,687 of amount, $389.62 of credit at the
    // 14.5% appropriate percentage, for every filer supporting an infirm
    // spouse.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "cmp", op: "eq", left: fact23("maritalStatus"), right: { kind: "enum", value: "married" } },
          { kind: "cmp", op: "eq", left: fact23("maritalStatus"), right: { kind: "enum", value: "common-law" } }
        ]
      },
      then: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "add",
            args: [
              rule25("ca.federal.basic_personal_amount"),
              {
                kind: "if",
                cond: fact23("spouseIsDependentDueToInfirmity"),
                then: money17(c8(2687)),
                else: money17("0")
              }
            ]
          },
          right: fact23("spouseNetIncome")
        }
      },
      else: money17("0")
    }
  },
  {
    id: "ca.federal.age_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Age amount, 65 and over (line 30100)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(2)",
      section: "s. 118(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "For the purpose of computing the tax payable under this Part for a taxation year by an individual who, before the end of the year, has attained the age of 65 years, there may be deducted the amount determined by the formula A \xD7 ($6,408 \u2013 B) where A is the appropriate percentage for the year; and B is 15% of the amount, if any, by which the individual's income for the year would exceed $25,921\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // TY2025 indexed figures, CRA Federal Worksheet line 30100.
      maximum: { value: c8(9028), type: "money" },
      threshold: { value: c8(45522), type: "money" }
    },
    // This rule yields the AMOUNT; the 15% reduction rate is statutory and
    // distinct from the appropriate percentage applied later.
    formula: {
      kind: "if",
      cond: fact23("isAge65OrOlder"),
      then: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: { kind: "param", name: "maximum" },
          right: {
            kind: "mulRate",
            base: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule25("ca.federal.net_income"),
                right: { kind: "param", name: "threshold" }
              }
            },
            rate: { num: "15", den: "100" },
            round: "half-up"
          }
        }
      },
      else: money17("0")
    }
  },
  {
    id: "ca.federal.pension_income_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Pension income amount (line 31400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(3)",
      section: "s. 118(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "\u2026there may be deducted an amount determined by the formula A \xD7 B where A is the appropriate percentage for the year; and B is the lesser of (a) $2,000, and (b) the total of (i) the eligible pension income of the individual for the taxation year\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The $2,000 is on the face of s. 118(3) and is NOT in the s. 117.1(2)
    // list of indexed amounts, so it is stated directly rather than pinned to
    // a CRA figure, and the rule is open-ended rather than year-versioned.
    formula: {
      kind: "min",
      args: [money17(c8(2e3)), fact23("taxablePensionIncome")]
    }
  },
  {
    id: "ca.federal.disability_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Disability amount (line 31600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.3(1)",
      section: "s. 118.3(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.3.html",
      excerpt: "Where (a) an individual has one or more severe and prolonged impairments in physical or mental functions \u2026 (a.2) \u2026a medical practitioner has certified in prescribed form that the impairment is a severe and prolonged impairment in physical or mental functions \u2026 there may be deducted in computing the individual's tax payable under this Part for the year the amount determined by the formula A \xD7 B\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // TY2025 figures, CRA Federal Worksheet line 31600. The three are
      // redundant and check each other: $10,138 base plus $5,914 maximum
      // supplement is exactly the $16,052 ceiling the worksheet states
      // separately.
      base: { value: c8(10138), type: "money" },
      maximumSupplement: { value: c8(5914), type: "money" },
      careThreshold: { value: c8(3464), type: "money" }
    },
    formula: {
      kind: "if",
      cond: fact23("hasDisabilityTaxCert"),
      then: {
        kind: "add",
        args: [
          { kind: "param", name: "base" },
          // THE UNDER-18 SUPPLEMENT. The worksheet self-validates: $10,138 base
          // plus $5,914 maximum supplement is exactly the $16,052 ceiling it
          // states separately. The supplement is reduced dollar for dollar by
          // child care and attendant care expenses above $3,464 — the same
          // costs cannot both fund a deduction and enlarge this credit.
          {
            kind: "if",
            cond: fact23("isUnder18ForDisabilityAmount"),
            then: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: { kind: "param", name: "maximumSupplement" },
                right: {
                  kind: "max0",
                  arg: {
                    kind: "sub",
                    left: fact23("childCareAndAttendantCareExpensesClaimed"),
                    right: { kind: "param", name: "careThreshold" }
                  }
                }
              }
            },
            else: money17("0")
          }
        ]
      },
      else: money17("0")
    }
  },
  {
    id: "ca.federal.protected_credit_amounts",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Part B amounts that rank ahead of tuition (line 101)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(2)(b); CRA Schedule 11 (5000-S11, 2025) line 12",
      section: "para. 118.61(2)(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt: "(b) the amount that would be the individual's tax payable under this Part for the year if no amount were deductible under this Division (other than an amount deductible under this section and any of subsections 118(1) to (10) and sections 118.01 to 118.07, 118.3 and 118.7)"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // EXACTLY the set para. 118.61(2)(b) protects, and exactly the T1's line
    // 101: ss. 118(1)-(10), 118.01 to 118.07, 118.3 and 118.7. Everything
    // BELOW line 101 on the return is excluded — student loan interest,
    // tuition, the two transfers in, donations and medical — which is what
    // makes tuition rank last and become carryforwardable.
    formula: {
      kind: "add",
      args: [
        rule25("ca.federal.basic_personal_amount"),
        //                     30000
        rule25("ca.federal.age_amount"),
        //                                30100
        rule25("ca.federal.spouse_amount"),
        //                             30300
        rule25("ca.federal.eligible_dependant_amount"),
        //                 30400
        rule25("ca.federal.canada_caregiver_amount_spouse_or_dependant"),
        //30425
        rule25("ca.federal.canada_caregiver_amount_other_dependants"),
        //  30450
        rule25("ca.federal.canada_caregiver_amount_infirm_children"),
        //   30500
        rule25("ca.federal.cpp_ei_premium_amount"),
        //              30800-31217
        rule25("ca.federal.volunteer_service_amount"),
        //           31220/31240
        rule25("ca.federal.canada_employment_amount"),
        //                  31260
        rule25("ca.federal.home_buyers_amount"),
        //                        31270
        rule25("ca.federal.home_accessibility_amount"),
        //                 31285
        rule25("ca.federal.adoption_expenses_amount"),
        //                  31300
        rule25("ca.federal.pension_income_amount"),
        //                     31400
        rule25("ca.federal.disability_amount"),
        //                         31600
        rule25("ca.federal.disability_transferred_amount")
        //             31800
      ]
    }
  },
  {
    id: "ca.federal.tuition_room",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Amount of tuition the year's tax can absorb (Schedule 11 line 13)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(2); CRA Schedule 11 (5000-S11, 2025) lines 11-13",
      section: "para. 118.61(2)(b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt: 'Enter the amount from line 26000 of your return on line 11 if it is $57,375 or less. If it is more than $57,375, enter the result of the following calculation: Amount from line 76 of your return \xF7 14.5% \u2026 Enter the amount from line 101 of your return \u2026 Line 11 minus line 12 (if negative, enter "0") [CRA Schedule 11]'
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // CRA'S DIVISION BY 14.5% IS THE WHOLE TRICK. Everything on Schedule 11 is
    // an AMOUNT, so the tax limb of para. 118.61(2)(b) has to be expressed as
    // one — dividing federal tax on taxable income by the appropriate
    // percentage gives the amount of credit that tax could absorb.
    //
    // The form states two cases and they are the SAME expression. Below
    // $57,375 the whole of taxable income sits in the first bracket, so tax is
    // exactly 14.5% of it and tax / 14.5% IS taxable income. Above it the
    // higher marginal rates make tax / 14.5% EXCEED taxable income, which is
    // the point: credits are worth 14.5% while the tax was charged at more, so
    // more tuition can be absorbed than a naive taxable-income cap would
    // allow. Written once, as the division.
    //
    // mulDiv keeps it exact — tax x 10000 / 1450, with no reciprocal rate to
    // round.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "mulDiv",
          a: rule25("ca.federal.tax_before_credits"),
          b: money17("1000000"),
          c: money17("145000"),
          round: "half-up"
        },
        right: rule25("ca.federal.protected_credit_amounts")
      }
    }
  },
  {
    id: "ca.federal.tuition_amount",
    version: 3,
    jurisdiction: "ca.federal",
    title: "Tuition amount (line 32300)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.5(1)",
      section: "s. 118.5(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.5.html",
      excerpt: "\u2026there may be deducted in computing the individual's tax payable under this Part for the year \u2026 the amount determined by the formula A \xD7 B where A is the appropriate percentage for the year and B is the total of fees paid in respect of the year\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // REDUCED BY THE CANADA TRAINING CREDIT, as of 2026-08-03. s. 118.5(1.2)
    // says the s. 118.5(1) deduction "is to be reduced by the amount
    // determined by the formula A x B", where A is the appropriate percentage
    // and B is the amount deemed paid under s. 122.91(1) — the training
    // credit. Because A is the same appropriate percentage this whole ladder
    // is multiplied by, reducing the CREDIT by A x B is arithmetically
    // identical to reducing the AMOUNT by B, which is what this does and what
    // keeps the rule inside the Part B ladder.
    //
    // Until this landed, a filer claiming both was OVER-CREDITED — the only
    // approximation in this corpus that erred toward too little tax rather
    // than too much.
    //
    // No cycle: the training credit reads the `tuitionFees` FACT directly
    // (half of it, capped at the training amount limit), never this rule.
    //
    // Floored at nil. The training credit is capped at half of eligible fees
    // by s. 122.91(2), so the subtraction cannot go negative on its own — the
    // floor guards an attested `trainingAmountLimit` that exceeds the year's
    // fees.
    //
    // THE CARRYFORWARD LANDED 2026-08-03, and this rule is now Schedule 11's
    // line 17 in full: line 14 plus line 16. The order matters and is the
    // form's, not a choice — the CARRYFORWARD is claimed first against the
    // available room, and only what it leaves is available for the current
    // year's fees. Claiming the current year first would waste carryforward
    // that has nowhere else to go, since this year's excess carries forward
    // again and the balance does not expire.
    //
    // The TRANSFER OUT to a spouse, parent or grandparent (ss. 118.81, 118.9)
    // still is not modelled, and does not need to be for this return: Schedule
    // 11 computes it at line 20 onwards from what is left AFTER line 17, so it
    // never changes the year's own claim. It matters only to next year's
    // carryforward balance, which this single-year engine does not track. The
    // RECEIVING side is modelled, at line 32400.
    formula: {
      kind: "add",
      args: [
        // Line 14: the carryforward, claimed FIRST and capped by the room.
        { kind: "min", args: [fact23("unusedTuitionCarryforward"), rule25("ca.federal.tuition_room")] },
        // Line 16: this year's fees, capped by whatever room the carryforward
        // left. Line 15 is line 13 minus line 14, which is the same as the
        // room less the carryforward actually claimed, floored at nil.
        {
          kind: "min",
          args: [
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: fact23("tuitionFees"),
                right: rule25("ca.federal.canada_training_credit")
              }
            },
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule25("ca.federal.tuition_room"),
                right: { kind: "min", args: [fact23("unusedTuitionCarryforward"), rule25("ca.federal.tuition_room")] }
              }
            }
          ]
        }
      ]
    }
  },
  {
    id: "ca.federal.unused_tuition_carryforward_to_next_year",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Unused federal tuition carried to next year (Schedule 11 line 20)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.61(1); CRA Schedule 11 (5000-S11, 2025) lines 18-20",
      section: "s. 118.61(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.61.html",
      excerpt: "Amount from line 10 of the previous page \u2026 Amount from line 17 of the previous page \u2026 Total unused federal tuition amount: Line 18 minus line 19 [CRA Schedule 11]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // INFORMATIONAL — it changes nothing on this return and is not in any
    // total. It exists because the engine could compute the carryforward all
    // along and simply never reported it, which left a student unable to see
    // the one number they need for next year.
    //
    // Total available (line 10) less what the room allowed them to claim
    // (line 17). The transfer OUT to a spouse, parent or grandparent comes off
    // this figure afterwards on Schedule 11 lines 21 onward, and is not
    // modelled — so for a filer who transfers, this is the amount BEFORE the
    // transfer.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "add",
          args: [
            fact23("unusedTuitionCarryforward"),
            {
              kind: "max0",
              arg: { kind: "sub", left: fact23("tuitionFees"), right: rule25("ca.federal.canada_training_credit") }
            }
          ]
        },
        right: rule25("ca.federal.tuition_amount")
      }
    }
  },
  {
    id: "ca.federal.student_loan_interest_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Interest on student loans (line 31900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.62",
      section: "s. 118.62",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.62.html",
      excerpt: "There may be deducted in computing an individual's tax payable under this Part for a taxation year the amount determined by the formula A \xD7 B where A is the appropriate percentage for the year, and B is the total of all amounts each of which is an amount paid in the year \u2026 on account of interest on a loan made to, or other amount owing by, the individual under the Canada Student Loans Act\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: fact23("studentLoanInterest")
  },
  {
    id: "ca.federal.cpp_ei_premium_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP contributions and EI premiums (lines 30800, 31200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.7",
      section: "s. 118.7",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.7.html",
      excerpt: "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted the amount determined by the formula A \xD7 B where A is the appropriate percentage for the year; and B is the total of (a) the total of all amounts each of which is an amount payable by the individual as an employee's premium or a self-employment premium for the year under the Employment Insurance Act, not exceeding the maximum amount of such premiums payable by the individual for the year under that Act\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Amounts actually paid, as attested by the facts. s. 118.7 caps each at
    // the statutory maximum for the year; the corpus does NOT enforce those
    // caps because the CPP maximum depends on the YMPE/YAMPE figures we do
    // not hold (see cpp-self-employed.ts). An over-stated input therefore
    // produces an over-stated credit — a known limit, recorded here.
    formula: {
      kind: "add",
      args: [
        fact23("cppContributionsPaid"),
        fact23("eiPremiumsPaid"),
        // Schedule 8: the employee half of base CPP on self-employment.
        rule25("ca.federal.cpp_self_employment_credit_amount")
      ]
    }
  },
  {
    id: "ca.federal.canada_employment_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada employment amount \u2014 NOT MODELLED (indexed figure unpinned)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118(10)",
      section: "s. 118(10)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "\u2026there may be deducted the amount determined by the formula A \xD7 B where A is the appropriate percentage for the taxation year; and B is the lesser of (a) $1,000, and (b) the total of all amounts, each of which is an amount included in computing the individual's income for the taxation year from an office or employment\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The s. 118(10) $1,000 is indexed under s. 117.1. The TY2025 figure is
      // not among the form-field constants, but CRA's guide states it in
      // words: "you can claim $1,471 (the maximum amount) on line 31260"
      // (5000-G (2025), page 37). Primary authority, just prose rather than a
      // form field.
      maximum: { value: c8(1471), type: "money" }
    },
    // "the lesser of $1,000 [indexed] and … income from an office or
    // employment". Self-employed income does NOT qualify — the guide is
    // explicit ("Self-employed individuals are not eligible to claim this
    // amount") — so this reads employmentIncome only.
    formula: {
      kind: "min",
      args: [{ kind: "param", name: "maximum" }, fact23("employmentIncome")]
    }
  },
  {
    id: "ca.federal.medical_expense_amount",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Allowable medical expenses (line 33200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118.2(1)",
      section: "s. 118.2(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.2.html",
      excerpt: "For the purpose of computing the tax payable under this Part by an individual for a taxation year, there may be deducted the amount determined by the formula A \xD7 [(B \u2212 C) + D] where A is the appropriate percentage for the taxation year; B is the total of the individual's medical expenses in respect of the individual, the individual's spouse or common-law partner or a child of the individual who has not attained the age of 18 years before the end of the taxation year\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // C is the LESSER of an indexed dollar amount and 3% of income. CRA's
      // return states both limbs at lines 108-109 of 5006-R (2025): "Amount
      // from line 23600 x 3%" and "Enter whichever is less: $2,834 or the
      // amount from line 108."
      cap: { value: c8(2834), type: "money" }
    },
    // (B − C), floored at nil. D — the s. 118.2(1) addition for expenses of
    // other dependants (line 33199) — is NOT modelled: no fact identifies a
    // dependant's medical expenses separately from the claimant's.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact23("medicalExpenses"),
        right: {
          kind: "min",
          args: [
            { kind: "param", name: "cap" },
            {
              kind: "mulRate",
              base: rule25("ca.federal.net_income"),
              rate: { num: "3", den: "100" },
              round: "half-up"
            }
          ]
        }
      }
    }
  },
  // ───────────────────────── the credit ─────────────────────────
  {
    id: "ca.federal.non_refundable_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total federal non-refundable tax credits (line 35000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118, s. 248(1) 'appropriate percentage'",
      section: "s. 118; s. 248(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "appropriate percentage, for a taxation year, means the lowest percentage referred to in subsection 117(2) for the taxation year"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Sum the AMOUNTS, then apply the appropriate percentage once. Applying
    // it per-amount and summing would round each credit separately and drift
    // from CRA's Step 5 Part B, which totals the amounts on line 33500 and
    // multiplies once on line 33800.
    formula: atAppropriatePercentage({
      kind: "add",
      args: [
        // Step 5 Part B in return order. Lines 30400 to 32600 all landed on
        // 2026-08-03; before that every one of them was simply absent, which
        // understated the credit and so OVERSTATED tax. The eligible dependant
        // amount was the worst of them — modelled in all twelve provinces and
        // in no federal rule.
        rule25("ca.federal.basic_personal_amount"),
        //                     30000
        rule25("ca.federal.age_amount"),
        //                                30100
        rule25("ca.federal.spouse_amount"),
        //                             30300
        rule25("ca.federal.eligible_dependant_amount"),
        //                 30400
        rule25("ca.federal.canada_caregiver_amount_spouse_or_dependant"),
        //30425
        rule25("ca.federal.canada_caregiver_amount_other_dependants"),
        //  30450
        rule25("ca.federal.canada_caregiver_amount_infirm_children"),
        //   30500
        rule25("ca.federal.cpp_ei_premium_amount"),
        //              30800-31217
        rule25("ca.federal.volunteer_service_amount"),
        //           31220/31240
        rule25("ca.federal.canada_employment_amount"),
        //                  31260
        rule25("ca.federal.home_buyers_amount"),
        //                        31270
        rule25("ca.federal.home_accessibility_amount"),
        //                 31285
        rule25("ca.federal.adoption_expenses_amount"),
        //                  31300
        rule25("ca.federal.pension_income_amount"),
        //                     31400
        rule25("ca.federal.disability_amount"),
        //                         31600
        rule25("ca.federal.disability_transferred_amount"),
        //             31800
        rule25("ca.federal.student_loan_interest_amount"),
        //              31900
        rule25("ca.federal.tuition_amount"),
        //                            32300
        rule25("ca.federal.tuition_transferred_amount"),
        //                32400
        rule25("ca.federal.amounts_transferred_from_spouse"),
        //           32600
        rule25("ca.federal.medical_expense_amount")
        //             33099-33200
      ]
    })
  }
];

// ../corpus-ca-federal/dist/rules/quebec-abatement.js
var fact24 = (factId) => ({ kind: "fact", factId });
var rule26 = (ruleId) => ({ kind: "rule", ruleId });
var money18 = (cents2) => ({ kind: "money", cents: cents2 });
var quebecAbatementRules = [
  {
    id: "ca.federal.quebec_abatement",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Refundable Quebec abatement (line 44000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 120(2), 120(4); Federal-Provincial Fiscal Arrangements Act, R.S.C. 1985, c. F-8, ss. 26, 27",
      section: "ITA s. 120(2); FPFAA ss. 26-27",
      url: "https://laws-lois.justice.gc.ca/eng/acts/F-8/section-27.html",
      excerpt: "Each individual is deemed to have paid, in prescribed manner and on prescribed dates, on account of the individual's tax under this Part for a taxation year an amount that bears the same relation to 3% of the tax otherwise payable under this Part by the individual for the year that (a) the individual's income earned in the year in a province that, on January 1, 1973, was a province providing schooling allowances within the meaning of the Youth Allowances Act \u2026 bears to (b) the individual's income for the year [ITA s. 120(2)] \u2026 tax abatement means the percentage that is applied to the tax otherwise payable under this Part within the meaning assigned by subsection 120(4) of the Income Tax Act to determine the amount that is deemed by subsection 120(2) of that Act to have been paid by an individual on account of the individual's tax for a taxation year [FPFAA s. 26] \u2026 the tax abatement applicable for the 1977 and subsequent taxation years shall be increased \u2026 by adding to the percentage figure of the tax abatement both of the unit numbers set out in subsections (2) and (3) [FPFAA s. 27(1)] \u2026 There shall be added 8.5 units \u2026 [s. 27(2)] \u2026 There shall be added 5 units \u2026 [s. 27(3)]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The 16.5% is the literal below rather than a named parameter: `mulRate`
    // takes a RateLit, and RuleParameter carries only money/int/bool/enum, so
    // a rate cannot be a named parameter here. Held as an exact rational —
    // 16.5% = 33/200 — never a float. Its derivation is 3 (ITA s. 120(2)) +
    // 8.5 (FPFAA s. 27(2)) + 5 (FPFAA s. 27(3)), and the citation excerpt
    // above carries all three limbs verbatim so a proof shows the arithmetic.
    formula: {
      kind: "if",
      cond: { kind: "cmp", op: "eq", left: fact24("province"), right: { kind: "enum", value: "QC" } },
      then: {
        // s. 120(2) APPORTIONS: the abatement bears the same relation to 16.5%
        // of tax otherwise payable as income earned in the province bears to
        // income for the year. For a filer with no establishment outside the
        // province that ratio is 1 and the multiplication is the whole story —
        // which is every ordinary employee, and why the question is not asked
        // of them. Only a filer reporting an out-of-province establishment
        // (Form T2203) pays the division.
        kind: "if",
        cond: fact24("hasPermanentEstablishmentOutsideProvince"),
        then: {
          // 16.5% x tax x (income in province / total income), exact — mulDiv
          // multiplies before dividing, so no intermediate rounding.
          kind: "mulDiv",
          a: {
            kind: "mulRate",
            base: rule26("ca.federal.tax_otherwise_payable"),
            rate: { num: "33", den: "200" },
            round: "half-up"
          },
          b: fact24("incomeEarnedInProvinceOfResidence"),
          c: rule26("ca.federal.total_income"),
          round: "half-up"
        },
        else: {
          kind: "mulRate",
          base: rule26("ca.federal.tax_otherwise_payable"),
          rate: { num: "33", den: "200" },
          round: "half-up"
        }
      },
      else: money18("0")
    }
  }
];

// ../corpus-ca-federal/dist/rules/refundable-credits.js
var fact25 = (factId) => ({ kind: "fact", factId });
var rule27 = (ruleId) => ({ kind: "rule", ruleId });
var money19 = (cents2) => ({ kind: "money", cents: cents2 });
var c9 = (dollars) => String(BigInt(dollars) * 100n);
var refundableCreditRules = [
  {
    id: "ca.federal.refundable_medical_expense_supplement",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refundable medical expense supplement (line 45200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.51",
      section: "s. 122.51(1), (2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.51.html",
      excerpt: "\u2026there is deemed to be paid at the end of the particular year on account of the individual's tax payable under this Part for the particular year the amount determined by the formula A \u2212 B where A is the lesser of (a) $1000, and (b) the total of (i) the amount determined by the formula (0.25/C) \xD7 D where C is the appropriate percentage for the particular taxation year, and D is the total of all amounts each of which is the amount determined by the formula in subsection 118.2(1) for the purpose of computing the individual's tax payable \u2026 and (ii) 25% of the total of all amounts each of which is the amount deductible under section 64 in computing the individual's income\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The $1,000 on the face of s. 122.51(2)(a) is indexed under
      // s. 117.1(2)(n); CRA's indexation page gives $1,504 for 2025.
      maxSupplement: { value: c9(1504), type: "money" },
      // s. 122.51(1)(c): the eligible-individual test requires employment and
      // business income of at least this amount. Indexed; $4,390 for 2025.
      minEarnings: { value: c9(4390), type: "money" },
      // B's phase-out threshold, from CRA worksheet 5000-D1 line 45200 step 7.
      incomeThreshold: { value: c9(33294), type: "money" }
    },
    // (0.25/C) x D LOOKS LIKE A RATE CONVERSION AND IS ONE. C is the
    // appropriate percentage (14.5% for 2025) and D is the s. 118.2(1) formula
    // amount — the medical CREDIT, not the expense. Dividing the credit by C
    // recovers the underlying expense figure, and 25% of that is the limb. So
    // the whole term is simply 25% of the s. 118.2 claim, which is exactly how
    // CRA's worksheet prints it. This corpus already holds that claim as an
    // AMOUNT (`medical_expense_amount`, before the appropriate percentage is
    // applied), so the conversion collapses and 25% is applied directly.
    //
    // Limb (ii), 25% of the s. 64 disability supports deduction, is nil — no
    // fact expresses s. 64, and it is recorded in the file header rather than
    // silently dropped.
    formula: {
      kind: "if",
      // s. 122.51(1)(c): an eligible individual needs employment and business
      // income of at least the minimum earnings threshold. Below it there is
      // no entitlement at all, not a reduced one.
      cond: {
        kind: "cmp",
        op: "lt",
        left: { kind: "add", args: [fact25("employmentIncome"), fact25("selfEmploymentIncome")] },
        right: { kind: "param", name: "minEarnings" }
      },
      then: money19("0"),
      else: {
        kind: "max0",
        arg: {
          kind: "sub",
          // A
          left: {
            kind: "min",
            args: [
              { kind: "param", name: "maxSupplement" },
              {
                kind: "mulRate",
                base: rule27("ca.federal.medical_expense_amount"),
                rate: { num: "25", den: "100" },
                round: "half-up"
              }
            ]
          },
          // B — 5% of adjusted income over the threshold. s. 122.51(1) assigns
          // "adjusted income" the s. 122.6 meaning, so this is the SAME base
          // the Canada Child Benefit uses, spouse included.
          right: {
            kind: "mulRate",
            base: {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule27("ca.federal.ccb_adjusted_income"),
                right: { kind: "param", name: "incomeThreshold" }
              }
            },
            rate: { num: "5", den: "100" },
            round: "half-up"
          }
        }
      }
    }
  },
  {
    id: "ca.federal.canada_carbon_rebate",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Canada Carbon Rebate \u2014 nil for TY2025, the programme having ended (s. 122.8)",
    citation: {
      source: 'Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.8; Department of Finance Canada, "Removing the consumer carbon price from Canadian law" (May 2025); CRA, Canada Carbon Rebate \u2014 what changed',
      section: "s. 122.8",
      url: "https://www.canada.ca/en/department-finance/news/2025/05/removing-the-consumer-carbon-price-from-canadian-law.html",
      excerpt: "\u2026eligible individual, in relation to a month specified for a taxation year, means an individual (other than a trust) who (a) has, before the specified month, attained the age of 19 years\u2026 [s. 122.8; the specified months for the final payment drew on the 2024 base taxation year]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THIS REFUSED UNTIL 2026-08-03, and it refused for the right reason. The
    // old note said s. 122.8 was still in the pinned consolidation and carried
    // no amounts, so neither nil nor a figure was supportable, and it named
    // exactly what would settle it: "whether any specified month draws on a
    // 2025 base taxation year".
    //
    // THAT QUESTION NOW HAS AN ANSWER, and it is no. The federal fuel charge
    // was removed effective 1 April 2025 and the rebate terminated with it.
    // CRA issued the FINAL payment from 22 April 2025, and that payment drew
    // on the 2024 base taxation year — filers had to have filed a 2024 return
    // to receive it. No specified month after it draws on any base year, so a
    // TY2025 return generates no entitlement at all.
    //
    // Nil is therefore an ANSWER now, not the guess it would have been before.
    // The distinction is the whole point of having refused: the figure did not
    // change, the evidence did.
    //
    // s. 122.8 itself is still in the consolidation and is deliberately left
    // alone — the rule is year-versioned instead, so a later year that revives
    // a rebate gets its own version rather than silently inheriting nil.
    formula: money19("0")
  },
  {
    id: "ca.federal.canada_training_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Canada training credit (line 45350)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.91",
      section: "s. 122.91(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.91.html",
      excerpt: "An individual who is resident in Canada throughout a taxation year, files a return of income for the taxation year and makes a claim under this subsection is deemed to have paid, at the end of the taxation year, on account of tax payable under this Part for the taxation year, an amount claimed by the individual that does not exceed the lesser of (a) the training amount limit of the individual for the taxation year, and (b) 50% of the amount that would be deductible under paragraph 118.5(1)(a) or (d) in computing the individual's tax payable\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The LIMIT is a running balance CRA maintains — $250 accrues each year on
    // meeting age and income conditions, less credits already claimed — and it
    // is reported on the notice of assessment. One tax year cannot reconstruct
    // it, so it is attested. The 50%-of-tuition cap is enforced here.
    //
    // Claiming the credit also REDUCES the tuition available for the s. 118.5
    // non-refundable credit. That interaction is not modelled: `tuitionFees`
    // feeds the s. 118.5 amount at its full value, so a filer claiming both
    // would be over-credited. Recorded in the file header.
    formula: {
      kind: "min",
      args: [
        fact25("trainingAmountLimit"),
        {
          kind: "mulRate",
          base: fact25("tuitionFees"),
          rate: { num: "1", den: "2" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.educator_school_supply_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Eligible educator school supply tax credit (line 46900)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.9",
      section: "s. 122.9(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.9.html",
      excerpt: "\u2026deemed to have paid, at the end of the year, on account of tax payable under this Part for the year, an amount equal to 25% of the least of (a) $1,000; (b) the total of all amounts each of which is an eligible supplies expense of the eligible educator for the year; and (c) if the eligible educator fails to provide the certificate referred to in subsection (3) in respect of the year, as and when requested by the Minister, nil."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    parameters: {
      // $1,000 on the face of s. 122.9(2)(a). NOT indexed — it is absent from
      // the s. 117.1(2) list and CRA's return prints it unchanged.
      supplyCap: { value: c9(1e3), type: "money" }
    },
    // 25% of the LEAST of the cap and the expense, so spending beyond $1,000
    // buys nothing. Limb (c) — nil where the employer certificate is not
    // produced on request — is an administrative condition the corpus cannot
    // observe and is treated as satisfied, which the fact description states.
    formula: {
      kind: "mulRate",
      base: {
        kind: "min",
        args: [{ kind: "param", name: "supplyCap" }, fact25("eligibleEducatorSupplies")]
      },
      rate: { num: "25", den: "100" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.mhrtc",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Multigenerational home renovation tax credit (line 45355)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.92",
      section: "s. 122.92(3)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.92.html",
      excerpt: "\u2026deemed to have paid, at the end of the taxation year, on account of tax payable under this Part for the taxation year, an amount equal to the amount determined by the formula A \xD7 B where A is the appropriate percentage for the taxation year; and B is the least of (a) $50,000, (b) the total of all amounts, each of which is a qualifying expenditure of the individual in respect of a qualifying renovation that ended in the taxation year\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      expenditureCap: { value: c9(5e4), type: "money" }
    },
    // A is the APPROPRIATE PERCENTAGE — so this credit inherits the TY2025
    // blended 14.5%, exactly as the s. 118 family does, and not the 15% a
    // reader of the pre-Bill-C-4 statute would expect. That is the same trap
    // the non-refundable credits carry, in a refundable credit.
    formula: {
      kind: "mulRate",
      base: {
        kind: "min",
        args: [{ kind: "param", name: "expenditureCap" }, fact25("mhrtcQualifyingExpenditure")]
      },
      rate: { num: "145", den: "1000" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.cpp_overpayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP or QPP overpayment (line 44800)",
    citation: {
      source: "Canada Pension Plan, R.S.C. 1985, c. C-8, s. 38(1); CRA form 5006-R (2025) Step 6",
      section: "CPP s. 38(1)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/C-8/section-38.html",
      excerpt: "CPP or QPP overpayment [T1 line 44800 \u2014 the excess of employee contributions withheld over the maximum required for the year]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Maximum EMPLOYEE contribution for 2025: 0.0595 x $67,800 = $4,034.10,
      // from T4127 Table 8.24, pinned in docs/parameters/cpp-ei-t4127.json.
      maxEmployeeContribution: { value: "403410", type: "money" }
    },
    // Over-withholding happens when someone works for more than one employer:
    // each applies the basic exemption and the ceiling independently, so the
    // combined total can exceed the annual maximum. The excess is refunded.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact25("cppContributionsPaid"),
        right: { kind: "param", name: "maxEmployeeContribution" }
      }
    }
  },
  {
    id: "ca.federal.ei_overpayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Employment Insurance overpayment (line 45000)",
    citation: {
      source: "Employment Insurance Act, S.C. 1996, c. 23, s. 96; CRA form 5006-R (2025) Step 6",
      section: "EI Act s. 96",
      url: "https://laws-lois.justice.gc.ca/eng/acts/E-5.6/section-96.html",
      excerpt: "Employment insurance (EI) overpayment [T1 line 45000 \u2014 the excess of premiums withheld over the maximum for the year]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Maximum employee premium for 2025: 0.0164 x $65,700 = $1,077.48, from
      // T4127 Table 8.28.
      maxEmployeePremium: { value: "107748", type: "money" }
    },
    // Same multiple-employer mechanism as the CPP overpayment above.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: fact25("eiPremiumsPaid"),
        right: { kind: "param", name: "maxEmployeePremium" }
      }
    }
  },
  {
    id: "ca.federal.total_refundable_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total refundable credits on the return (toward line 48200)",
    citation: {
      source: "CRA form 5006-R (2025) Step 6, lines 44000-47900",
      section: "T1 Step 6",
      url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html",
      excerpt: "Total credits: Add lines 150 to 165. [5006-R (2025) p. 8, line 48200 \u2014 the total subtracted from line 43500 to give a refund or balance owing]"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 48200 also includes line 43700, income tax deducted at source. That
    // is deliberately NOT here: this rule totals the CREDITS, and withholding
    // is not a credit. Jason's instruction is that tax payable and the refund
    // are computed only when asked for with withholding supplied, so the two
    // stay separate and this rule is answerable without it.
    //
    // The Canada Carbon Rebate is absent because it REFUSES — including it
    // would make this whole total refuse for every filer, which would be the
    // refusal spreading rather than being contained.
    formula: {
      kind: "add",
      args: [
        rule27("ca.federal.quebec_abatement"),
        rule27("ca.federal.cpp_overpayment"),
        rule27("ca.federal.ei_overpayment"),
        rule27("ca.federal.refundable_medical_expense_supplement"),
        rule27("ca.federal.cwb"),
        rule27("ca.federal.canada_training_credit"),
        rule27("ca.federal.mhrtc"),
        rule27("ca.federal.educator_school_supply_credit"),
        fact25("investmentTaxCreditRefund"),
        fact25("partXII2TaxCredit"),
        fact25("employeeGstHstRebate"),
        fact25("journalismLabourTaxCredit"),
        fact25("fuelChargeProceedsToFarmers"),
        fact25("taxPaidByInstalments")
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/social-benefits-repayment.js
var fact26 = (factId) => ({ kind: "fact", factId });
var rule28 = (ruleId) => ({ kind: "rule", ruleId });
var c10 = (dollars) => String(BigInt(dollars) * 100n);
var socialBenefitsRepaymentRules = [
  {
    id: "ca.federal.oas_recovery_tax",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Old Age Security recovery tax (line 42200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 180.2(2)",
      section: "s. 180.2(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-180.2.html",
      excerpt: "Every individual shall pay a tax under this Part for each taxation year equal to the amount determined by the formula A(1 \u2212 B) where A is the lesser of (a) the amount, if any, by which (i) the total of all amounts each of which is the amount of any pension, supplement or spouse's or common-law partner's allowance under the Old Age Security Act included in computing the individual's income under Part I for the year exceeds (ii) the amount of any deduction allowed under subparagraph 60(n)(i)\u2026, and (b) 15% of the amount, if any, by which the individual's adjusted income for the year exceeds $50,000; and B is the rate of tax payable\u2026"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // The $50,000 on the face of s. 180.2(2)(b), indexed to TY2025.
      baseAmount: { value: c10(93454), type: "money" }
    },
    // A = lesser of (OAS received) and (15% of income over the base amount).
    // B = 0: full-year resident filers only, per the file header.
    formula: {
      kind: "min",
      args: [
        fact26("oasBenefits"),
        {
          kind: "mulRate",
          base: {
            kind: "max0",
            arg: {
              kind: "sub",
              // Line 23400, NOT line 23600. Reading net income would be
              // circular once para. 60(w) is modelled — net income is reduced
              // by this very tax. The Act breaks its own cycle: s. 180.2(1)
              // defines "adjusted income" as income computed with no amount
              // "deductible under paragraph 20(1)(ww) or 60(w), (y) or (z)".
              // CRA's return says the same thing operationally — the line
              // 23500 chart is triggered when "the amount on line 23400 is
              // more than $93,454".
              left: rule28("ca.federal.net_income_before_adjustments"),
              right: { kind: "param", name: "baseAmount" }
            }
          },
          rate: { num: "15", den: "100" },
          round: "half-up"
        }
      ]
    }
  },
  {
    id: "ca.federal.ei_benefit_repayment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Employment Insurance benefit repayment (EI Act s. 145)",
    citation: {
      source: "Employment Insurance Act, S.C. 1996, c. 23, s. 145; deductible under Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), para. 60(v.1)",
      section: "EI Act s. 145(1), (2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/E-5.6/section-145.html",
      excerpt: "If a claimant's income for a taxation year exceeds 1.25 times the maximum yearly insurable earnings, the claimant shall repay to the Receiver General 30% of the lesser of (a) the total benefits, other than special benefits and benefits under Part VII.1, paid to the claimant in the taxation year, and (b) the amount by which the claimant's income for the taxation year exceeds 1.25 times the maximum yearly insurable earnings. \u2026 (2) Subsection (1) does not apply in respect of a claimant who was paid regular benefits for less than one week in the ten years before the taxation year referred to in that subsection."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // 1.25 x the maximum yearly insurable earnings. NOT an independent
      // constant: the MIE is $65,700 for 2025 (T4127 Table 8.28, pinned in
      // docs/parameters/cpp-ei-t4127.json), and 1.25 x 65,700 = 82,125 —
      // exactly the figure CRA prints on 5006-R p. 4. A TY2026 version must
      // recompute from the 2026 MIE ($68,900 -> $86,125), never index this.
      threshold: { value: c10(82125), type: "money" }
    },
    // This REFUSED until 2026-08-01, for want of two facts rather than for any
    // uncertainty about the law. Both are now asked.
    //
    // SPECIAL BENEFITS ARE EXCLUDED. s. 145(1)(a) takes "the total benefits,
    // other than special benefits and benefits under Part VII.1" — so
    // sickness, maternity, parental and compassionate-care benefits are not in
    // the base at all. A claimant whose EI was entirely parental benefits
    // repays NOTHING however high their income, which is the opposite of what
    // a naive reading of the threshold would produce.
    //
    // s. 145(2) EXEMPTS A FIRST-TIME CLAIMANT outright: someone paid regular
    // benefits for less than one week in the prior ten years repays nothing.
    // That is a complete carve-out, not a reduction.
    //
    // Income is measured on line 23400, consistent with the OAS limb and with
    // CRA's own trigger on 5006-R p. 4.
    formula: {
      kind: "if",
      cond: {
        kind: "or",
        args: [
          { kind: "cmp", op: "le", left: fact26("eiBenefits"), right: { kind: "money", cents: "0" } },
          { kind: "not", arg: fact26("paidRegularEiBenefitsInPriorTenYears") }
        ]
      },
      then: { kind: "money", cents: "0" },
      else: {
        kind: "mulRate",
        base: {
          kind: "min",
          args: [
            // (a) benefits paid, LESS special benefits
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: fact26("eiBenefits"),
                right: fact26("eiSpecialBenefits")
              }
            },
            // (b) income over 1.25 x the maximum insurable earnings
            {
              kind: "max0",
              arg: {
                kind: "sub",
                left: rule28("ca.federal.net_income_before_adjustments"),
                right: { kind: "param", name: "threshold" }
              }
            }
          ]
        },
        rate: { num: "30", den: "100" },
        round: "half-up"
      }
    }
  },
  {
    id: "ca.federal.social_benefits_repayment",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Social benefits repayment (line 23500, and line 42200)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), paras. 60(v.1), 60(w); CRA form 5006-R (2025) Step 3, line 23500",
      section: "paras. 60(v.1), 60(w)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable \u2026 (v.1) any benefit repayment payable by the taxpayer under Part VII of the Employment Insurance Act \u2026 (w) the amount of the taxpayer's tax payable under Part I.2 for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // LINE 23500 IS A SUM OF TWO LIMBS, and CRA's own chart says so: it is
    // completed if EITHER "you entered an amount for EI and other benefits on
    // line 11900 and the amount on line 23400 is more than $82,125" OR "you
    // entered an amount for OAS pension on line 11300 … and the amount on line
    // 23400 is more than $93,454" (5006-R p. 4). The same total is carried to
    // line 42200 in Step 6.
    //
    // The EI limb REFUSED until 2026-08-01 and now computes. Both limbs are
    // guarded so that a filer with neither benefit resolves neither rule —
    // which also keeps `net_income` free of their year bounds. Same lazy
    // dispatch idiom as `byProvince` in rules/cwb.ts.
    formula: {
      kind: "add",
      args: [
        {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "le",
            left: fact26("oasBenefits"),
            right: { kind: "money", cents: "0" }
          },
          then: { kind: "money", cents: "0" },
          else: rule28("ca.federal.oas_recovery_tax")
        },
        {
          kind: "if",
          cond: {
            kind: "cmp",
            op: "le",
            left: fact26("eiBenefits"),
            right: { kind: "money", cents: "0" }
          },
          then: { kind: "money", cents: "0" },
          else: rule28("ca.federal.ei_benefit_repayment")
        }
      ]
    }
  }
];

// ../corpus-ca-federal/dist/rules/split-income.js
var fact27 = (factId) => ({ kind: "fact", factId });
var rule29 = (ruleId) => ({ kind: "rule", ruleId });
var CITE6 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 120.4; CRA form T1206, T1 line 40424",
  url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-120.4.html"
};
var splitIncomeRules = [
  {
    id: "ca.federal.tax_on_split_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal tax on split income (line 40424)",
    citation: {
      ...CITE6,
      section: "s. 120.4(2)",
      excerpt: "(2) There shall be added to a specified individual's tax payable under this Part for a taxation year the highest individual percentage for the year multiplied by the individual's split income for the year."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // 33% is the "highest individual percentage" — the top rate of the
    // s. 117(2) table, which rules/tax-brackets.ts pins from the same source.
    // Stated as a literal here because a rate cannot be a RuleParameter, and
    // year-versioned because the top rate is a year's fact.
    formula: {
      kind: "mulRate",
      base: fact27("splitIncome"),
      rate: { num: "33", den: "100" },
      round: "half-up"
    }
  },
  {
    id: "ca.federal.split_income_minimum_tax",
    version: 1,
    jurisdiction: "ca.federal",
    title: "The s. 120.4(3) floor on tax payable",
    citation: {
      ...CITE6,
      section: "s. 120.4(3)",
      excerpt: "(3) Notwithstanding any other provision of this Act, if an individual is a specified individual for a taxation year, the individual's tax payable under this Part for the year shall not be less than the amount, if any, determined by the formula (A + B) \u2212 (C + D) where A is the amount added under subsection (2) \u2026 B is the amount that is the lesser of the amounts determined under paragraphs 117(2.1)(a) and (b) \u2026 C is the amount deducted under section 118.3 \u2026 and D is the total of all amounts each of which is the amount that (a) may be deducted under section 121 or 126 \u2026 and (b) can reasonably be considered to be in respect of an amount included in computing the [split income]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // ONLY THREE CREDITS SURVIVE against the split-income tax: the disability
    // amount (C) and the dividend and foreign tax credits attributable to the
    // split income itself (D). Every other credit — basic personal, spousal,
    // medical, donations, tuition — is barred from reducing it, which is what
    // "notwithstanding any other provision of this Act" is doing.
    //
    // Element B is nil here; see the file header for why and in which
    // direction that errs.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule29("ca.federal.tax_on_split_income"),
        right: {
          kind: "add",
          args: [
            // C — s. 118.3 is an AMOUNT in the Part B ladder, so the credit it
            // yields is the amount at the appropriate percentage.
            {
              kind: "mulRate",
              base: rule29("ca.federal.disability_amount"),
              rate: { num: "145", den: "1000" },
              round: "half-up"
            },
            fact27("creditsAttributableToSplitIncome")
          ]
        }
      }
    }
  }
];

// ../corpus-ca-federal/dist/rules/step6.js
var fact28 = (factId) => ({ kind: "fact", factId });
var rule30 = (ruleId) => ({ kind: "rule", ruleId });
var T1 = {
  source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 2, 156.1, 161; CRA form 5006-R (2025) Step 6",
  url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/tax-packages-years/general-income-tax-benefit-package.html"
};
var step6Rules = [
  {
    id: "ca.federal.cpp_payable_on_self_employment",
    version: 1,
    jurisdiction: "ca.federal",
    title: "CPP contributions payable on self-employment income (line 42100)",
    citation: {
      ...T1,
      section: "Canada Pension Plan, s. 10",
      excerpt: "CPP contributions payable on self-employment income and other earnings (complete Schedule 8 or Form RC381, whichever applies) [T1 line 42100]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // THE FULL CONTRIBUTION, both halves. A self-employed person pays the
    // employee and employer shares, which is why the return then gives half
    // the base back as a credit (line 31000) and the enhanced portion plus the
    // other half of the base as a deduction (line 22200). Those two already
    // exist; this is the payable side they were computed from.
    formula: {
      kind: "add",
      args: [rule30("ca.federal.cpp_base_self_employment"), rule30("ca.federal.cpp_enhanced_self_employment")]
    }
  },
  {
    id: "ca.federal.total_payable",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total payable (line 43500)",
    citation: {
      ...T1,
      section: "s. 2(1); Step 6",
      excerpt: "Total payable. Add lines 143 to 147. [T1 line 43500 \u2014 net federal tax, CPP and EI payable on self-employment, the social benefits repayment, and provincial or territorial tax]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Line 42200 belongs HERE and not inside line 42000 — it is a Part I.2
    // tax reported as a sibling of net federal tax, not a component of it.
    // Its appearance here alongside the para. 60(w) deduction at line 23600 is
    // not double-counting: one is a deduction against income, the other is the
    // tax itself.
    //
    // Line 42800 dispatches on the province fact, so a Quebec return refuses
    // here rather than silently omitting provincial tax — which is the right
    // answer, since a Quebec filer's provincial tax is on a TP-1 this corpus
    // does not model.
    formula: {
      kind: "add",
      args: [
        rule30("ca.federal.net_tax"),
        //                                   42000
        rule30("ca.federal.cpp_payable_on_self_employment"),
        //            42100
        fact28("eiPremiumsPayableOnSelfEmployment"),
        //                    42120
        rule30("ca.federal.social_benefits_repayment"),
        //                 42200
        rule30("ca.provincial_tax")
        //                                    42800
      ]
    }
  },
  {
    id: "ca.federal.total_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Total credits (line 48200)",
    citation: {
      ...T1,
      section: "Step 6",
      excerpt: "Total credits. Add lines 150 to 165. [T1 line 48200 \u2014 total income tax deducted, the refundable Quebec abatement, CPP and EI overpayments, and every refundable credit]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // `total_refundable_credits` already carries lines 44000 to 47600. What it
    // does NOT carry, and what this rule adds, is tax withheld at source
    // (43700) — the largest number on most returns and the reason a refund
    // exists at all — and the Form 479 provincial credits.
    formula: {
      kind: "add",
      args: [
        fact28("incomeTaxDeducted"),
        //                                    43700
        rule30("ca.federal.total_refundable_credits"),
        //            44000-47600
        fact28("provincialForm479Credits")
        //                             47900
      ]
    }
  },
  {
    id: "ca.federal.refund_or_balance_owing",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refund or balance owing (line 48400 or 48500)",
    citation: {
      ...T1,
      section: "Step 6",
      excerpt: "Refund or balance owing. Line 149 minus line 166. If the amount is negative, enter it on line 48400 below. If the amount is positive, enter it on line 48500 below. [T1 lines 48400, 48500]"
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // SIGNED, deliberately, and the only rule in this corpus where a negative
    // money value is the answer rather than an error. Positive is owing,
    // negative is a refund — the return's own convention. Callers wanting an
    // unsigned figure use `refund` or `balance_owing` below.
    formula: {
      kind: "sub",
      left: rule30("ca.federal.total_payable"),
      right: rule30("ca.federal.total_credits")
    }
  },
  {
    id: "ca.federal.refund",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Refund (line 48400)",
    citation: { ...T1, section: "Step 6", excerpt: "Refund [T1 line 48400]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    // Nil where tax is owing, which is what line 48400 holds on such a return.
    formula: { kind: "max0", arg: { kind: "sub", left: rule30("ca.federal.total_credits"), right: rule30("ca.federal.total_payable") } }
  },
  {
    id: "ca.federal.balance_owing",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Balance owing (line 48500)",
    citation: { ...T1, section: "Step 6", excerpt: "Balance owing. Your balance owing is due no later than April 30, 2026. [T1 line 48500]" },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    formula: { kind: "max0", arg: rule30("ca.federal.refund_or_balance_owing") }
  }
];

// ../corpus-ca-federal/dist/rules/tax-brackets.js
var rule31 = (ruleId) => ({ kind: "rule", ruleId });
var c11 = (dollars) => String(BigInt(dollars) * 100n);
var TY2025_TABLE = [
  { threshold: c11(0), rate: { num: "145", den: "1000" } },
  // 14.5% blended
  { threshold: c11(57375), rate: { num: "205", den: "1000" } },
  // 20.5%
  { threshold: c11(114750), rate: { num: "26", den: "100" } },
  // 26%
  { threshold: c11(177882), rate: { num: "29", den: "100" } },
  // 29%
  { threshold: c11(253414), rate: { num: "33", den: "100" } }
  // 33%
];
var taxBracketRules = [
  {
    id: "ca.federal.tax_before_credits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Federal tax on taxable income, TY2025 (Step 5 Part A)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 117(2), as amended by Bill C-4; rates and thresholds per CRA form 5006-R (2025) Step 5 Part A",
      section: "s. 117(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-117.html",
      excerpt: `The tax payable under this Part by an individual on the individual's taxable income or taxable income earned in Canada, as the case may be (in this Subdivision referred to as the "amount taxable") for a taxation year is (a) 14% of the amount taxable, if the amount taxable is equal to or less than the amount determined for the taxation year in respect of $57,375; (b) if the amount taxable is greater than $57,375, but is equal to or less than $114,750, the maximum amount determinable in respect of the taxation year under paragraph (a), plus 20.5% of the amount by which the amount taxable exceeds $57,375 for the year\u2026 [NOTE: the 14% in paragraph (a) is the post-Bill C-4 rate as consolidated; TY2025 is administered at the blended 14.5% because the cut took effect 1 July 2025 \u2014 see the file header and CRA form 5006-R Step 5 Part A.]`
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    // TY2025 only; TY2026 thresholds are not yet pinned
    output: { type: "money" },
    formula: {
      kind: "brackets",
      base: rule31("ca.federal.taxable_income"),
      table: TY2025_TABLE,
      // EXACT accumulation, not the engine default. CRA's Step 5 Part A
      // prints a cumulative tax figure at each threshold, and those figures
      // are built from unrounded arithmetic: $8,319.38 / $20,081.25 /
      // $36,495.57 / $58,399.85. Rounding each band to the cent before
      // summing reproduces only the first of the four, because 14.5% of
      // $57,375 is exactly half a cent and rounds up before being carried
      // into the bands above it. Exact accumulation reproduces all four.
      accumulate: "exact"
    }
  }
];

// ../corpus-ca-federal/dist/rules/topup-credit.js
var rule32 = (ruleId) => ({ kind: "rule", ruleId });
var topupCreditRules = [
  {
    id: "ca.federal.topup_tax_credit",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Top-up tax credit (line 34990)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 118 as affected by the Bill C-4 rate reduction; CRA Federal Worksheet 5000-D1 (2025) line 34990 chart; CRA guide 5000-G (2025) p. 45",
      section: "line 34990 (CRA worksheet)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-118.html",
      excerpt: "The top-up tax credit (TTC) effectively maintains a 15% rate for certain non-refundable tax credits claimed on amounts over the first income tax bracket threshold of $57,375 for 2025. To calculate your TTC, use the chart for line 34990 on your Federal Worksheet."
    },
    effectiveFrom: "2025-01-01",
    effectiveTo: "2026-01-01",
    output: { type: "money" },
    parameters: {
      // Worksheet chart line 4 — 14.5% of the $57,375 first bracket threshold.
      thresholdCredit: { value: "831938", type: "money" }
    },
    // (line 33800 + Schedule 9 line 22 − 8,319.38), floored at nil, × 3.45%
    formula: {
      kind: "mulRate",
      base: {
        kind: "max0",
        arg: {
          kind: "sub",
          left: {
            kind: "add",
            args: [
              rule32("ca.federal.non_refundable_credits"),
              rule32("ca.federal.donations_credit")
            ]
          },
          right: { kind: "param", name: "thresholdCredit" }
        }
      },
      // Worksheet chart line 6.
      rate: { num: "345", den: "10000" },
      round: "half-up"
    }
  }
];

// ../corpus-ca-federal/dist/rules/taxable-income.js
var fact29 = (factId) => ({ kind: "fact", factId });
var rule33 = (ruleId) => ({ kind: "rule", ruleId });
var taxableIncomeRules = [
  {
    id: "ca.federal.net_income_before_adjustments",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net income before adjustments (line 23400)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 3(c); CRA form 5006-R (2025) Step 3",
      section: "paras. 3(c), 3(d)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-3.html",
      excerpt: "\u2026(c) determine the amount, if any, by which the total determined under paragraph (a) plus the amount determined under paragraph (b) exceeds the total of the deductions permitted by Subdivision E \u2026 (d) determine the amount, if any, by which the amount determined under paragraph (c) exceeds the total of all amounts each of which is the taxpayer's loss for the year from an office, employment, business or property or the taxpayer's allowable business investment loss for the year\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Total income (line 15000) less total deductions (line 23300). This was
    // `net_income` itself until 2026-08-01; net income is now the two-step
    // figure CRA's return actually computes, and this is its first step.
    //
    // It exists as a NAMED line because two provisions measure on it rather
    // than on line 23600: s. 180.2 (via the "adjusted income" definition) and
    // s. 63(2). CRA's own form confirms the first — the line 23500 chart is
    // triggered when "the amount on line 23400 is more than $93,454", not
    // line 23600.
    //
    // "the amount, if any, by which … exceeds …" — nil, never negative.
    // PARAGRAPH (d) LANDED 2026-08-03, and with it the loss chain.
    //
    // s. 3 is deliberately one-directional: para. (a) totals only the sources
    // that PRODUCED income, and para. (d) then subtracts "the total of all
    // amounts each of which is the taxpayer's loss for the year from an
    // office, employment, business or property or the taxpayer's allowable
    // business investment loss for the year". That is why every income fact
    // in this catalogue carries min 0 — a loss is not negative income, it is
    // a separate subtraction one step later.
    //
    // Until this landed, a filer whose business lost money in the year could
    // not be modelled at all: the loss had nowhere to go and the income facts
    // refused to hold it.
    //
    // The ABIL limb of para. (d) is NOT added here. CRA gives it effect as a
    // Step 3 deduction at line 21700, inside total_deductions, so adding it
    // again would double-count it. The fact's own description says so.
    //
    // "the amount, if any, by which" — nil, never negative, which paras. (e)
    // and (f) then confirm: income is the para. (d) amount where one is
    // determined, and deemed nil otherwise.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: {
          kind: "max0",
          arg: {
            kind: "sub",
            left: rule33("ca.federal.total_income"),
            right: rule33("ca.federal.total_deductions")
          }
        },
        right: fact29("currentYearLossesFromOfficeEmploymentBusinessOrProperty")
      }
    }
  },
  {
    id: "ca.federal.net_income",
    version: 2,
    jurisdiction: "ca.federal",
    title: "Net income (line 23600)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), ss. 3(c), 60(w); CRA form 5006-R (2025) Step 3",
      section: "s. 3(c); para. 60(w)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-60.html",
      excerpt: "There may be deducted in computing a taxpayer's income for a taxation year such of the following amounts as are applicable \u2026 (w) the amount of the taxpayer's tax payable under Part I.2 for the year"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // Line 23600 = line 23400 − line 23500. The para. 60(w) deduction for the
    // Part I.2 tax was MISSING entirely until 2026-08-01, so net income — and
    // therefore taxable income, the medical floor, the BPA and age phase-outs,
    // the donations limit and the CWB — were all overstated for any filer
    // whose Old Age Security was clawed back.
    //
    // 5006-R (2025) page 4 is explicit: line 53 is "Add lines 35 to 52" giving
    // 23300, line 54 is 23400 "Net income before adjustments", line 55 is
    // 23500 "Social benefits repayment", and line 56 is 23600 "Line 54 minus
    // line 55". The repayment sits OUTSIDE line 23300, which is why it is
    // subtracted here rather than folded into `total_deductions`.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule33("ca.federal.net_income_before_adjustments"),
        right: rule33("ca.federal.social_benefits_repayment")
      }
    }
  },
  {
    id: "ca.federal.division_c_deductions",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Division C deductions \u2014 none modelled in v1",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), Division C, ss. 110\u2013114.2",
      section: "Division C",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-110.html",
      excerpt: "For the purpose of computing the taxable income of a taxpayer for a taxation year, there may be deducted such of the following amounts as are applicable\u2026"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // No longer zero. Net capital losses of other years (s. 111(1)(b)) landed
    // 2026-08-01 and are a Division C deduction — they reduce TAXABLE income,
    // not net income, which is why they belong here and not in
    // `total_deductions`.
    //
    // Now carries the s. 111(1)(b) net capital loss carryforward, the
    // s. 111(1)(a) non-capital loss carryforward and the s. 110.6 capital
    // gains deduction. Still absent: the s. 110(1)(d) security options
    // deduction and the s. 110.7 northern residents deduction.
    formula: {
      kind: "add",
      args: [
        rule33("ca.federal.net_capital_losses"),
        rule33("ca.federal.non_capital_losses_other_years"),
        rule33("ca.federal.capital_gains_deduction"),
        // Line 25000, the other side of line 14700. s. 110(1)(f) deducts
        // workers' compensation, social assistance and net federal
        // supplements in computing TAXABLE income, having included them in
        // total income — so they raise net income and nothing else.
        //
        // STATED EXCEPTION: where a filer reports net federal supplements AND
        // the Federal Worksheet's line 9 exceeds $93,454, CRA reduces this
        // deduction. That combination is close to impossible — the GIS is
        // itself income-tested far below that figure — and the corpus takes
        // the full deduction, which UNDERSTATES taxable income in that one
        // case.
        rule33("ca.federal.other_payments"),
        // Division C lines with no computation of their own. Limited
        // partnership losses (25100), northern residents (25500), the
        // specify-your-own additional deductions (25600) and the s. 110.61
        // employee-ownership-trust capital gains deduction (25395) all reduce
        // TAXABLE income rather than net income, which is why they sit here
        // and not in total_deductions.
        { kind: "fact", factId: "limitedPartnershipLossesOtherYears" },
        { kind: "fact", factId: "northernResidentsDeduction" },
        { kind: "fact", factId: "additionalDeductions" },
        { kind: "fact", factId: "capitalGainsDeductionQualifyingTransfers" }
      ]
    }
  },
  {
    id: "ca.federal.taxable_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Taxable income (line 26000)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 2(2)",
      section: "s. 2(2)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-2.html",
      excerpt: "The taxable income of a taxpayer for a taxation year is the taxpayer's income for the year plus the additions and minus the deductions permitted by Division C."
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule33("ca.federal.net_income"),
        right: rule33("ca.federal.division_c_deductions")
      }
    }
  }
];
var adjustedIncomeRules = [
  {
    id: "ca.federal.adjusted_income",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income (s. 122.6)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.6",
      section: "s. 122.6 \u201Cadjusted income\u201D",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt: "adjusted income, of an individual for a taxation year, means the total of all amounts each of which would be the income for the year of the individual or of the person who was the individual's cohabiting spouse or common-law partner at the end of the year if in computing that income no amount were (a) included (i) under paragraph 56(1)(q.1) or subsection 56(6), (ii) in respect of any gain from a disposition of property to which section 79 applies, or (iii) in respect of a gain described in subsection 40(3.21), or (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // The INDIVIDUAL's limb only. s. 122.6 totals the individual and their
    // cohabiting partner, but each benefit picks its own partner test — the
    // CCB at the beginning of the benefit month, the GST credit up to sixteen
    // months later, the CWB by "eligible spouse" — so the family aggregation
    // stays in each benefit's own rule and this supplies the per-person base.
    formula: {
      kind: "max0",
      arg: {
        kind: "sub",
        left: rule33("ca.federal.net_income"),
        right: { kind: "add", args: [{ kind: "fact", factId: "uccbIncome" }, { kind: "fact", factId: "rdspIncome" }] }
      }
    }
  },
  {
    id: "ca.federal.adjusted_income_for_benefits",
    version: 1,
    jurisdiction: "ca.federal",
    title: "Adjusted income including split income added back (s. 122.6)",
    citation: {
      source: "Income Tax Act, R.S.C. 1985, c. 1 (5th Supp.), s. 122.6, para. 20(1)(ww)",
      section: "s. 122.6 \u201Cadjusted income\u201D, para. (b)",
      url: "https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.6.html",
      excerpt: "adjusted income \u2026 means the total of all amounts each of which would be the income for the year of the individual \u2026 if in computing that income no amount were \u2026 (b) deductible under paragraph 20(1)(ww) or 60(y) or (z)"
    },
    effectiveFrom: "2025-01-01",
    output: { type: "money" },
    // SPLIT INCOME IS ADDED BACK FOR BENEFIT PURPOSES. Para. 20(1)(ww) takes
    // it out of income — which is why it never reaches taxable income and is
    // taxed only by s. 120.4(2) — but s. 122.6 paragraph (b) says to compute
    // adjusted income as though that deduction had not been made. So a filer
    // with split income pays 33% on it AND has it counted against the CCB, the
    // GST/HST credit and the CWB.
    //
    // Without this, modelling TOSI would have OVERSTATED every income-tested
    // benefit for exactly the filers it applies to.
    //
    // Still absent from this definition: the s. 79 surrender gains, the
    // ss. 40(3.21) gain and the paras. 60(y) and 60(z) repayments.
    formula: {
      kind: "add",
      args: [rule33("ca.federal.adjusted_income"), { kind: "fact", factId: "splitIncome" }]
    }
  }
];

// ../corpus-ca-federal/dist/index.js
var rules = [
  // Dependency order: income sources, then aggregation, then deductions,
  // then the net/taxable income chain, then tax. Order is documentary — the
  // engine resolves rule references by id — but keeping it honest makes the
  // chain readable in the file as well as in a proof.
  ...incomeRules,
  ...otherPaymentsRules,
  ...otherIncomeLineRules,
  ...dividendRules,
  ...capitalGainsRules,
  ...deductionRules,
  ...otherDeductionLineRules,
  ...taxableIncomeRules,
  ...adjustedIncomeRules,
  ...taxBracketRules,
  ...dependantCreditRules,
  ...politicalContributionRules,
  ...nonRefundableCreditRules,
  ...donationRules,
  ...dividendTaxCreditRules,
  ...cppSelfEmployedRules,
  ...topupCreditRules,
  // AMT must follow the credit rules it reads (s. 127.531) and precede
  // net-tax, which now takes both line 42900 and the AMT excess from it.
  ...splitIncomeRules,
  ...amtRules,
  ...quebecAbatementRules,
  ...cwbRules,
  ...gstCreditRules,
  ...ccbRules,
  ...refundableCreditRules,
  ...deferredFeatureRules,
  ...socialBenefitsRepaymentRules,
  ...netTaxRules,
  ...ontarioRules,
  ...britishColumbiaRules,
  ...albertaRules,
  ...saskatchewanRules,
  ...manitobaRules,
  ...newBrunswickRules,
  ...novaScotiaRules,
  ...territoryRules,
  ...atlanticRules,
  ...provincialDispatchRules,
  // Step 6 last: it reads line 42800, which dispatches on the province.
  ...step6Rules
];
var corpusInput = {
  name: "@opencantax/corpus-ca-federal",
  version: "0.1.0",
  rules,
  facts
};
var cached = null;
function getCorpus() {
  if (!cached)
    cached = loadCorpus(corpusInput);
  return cached;
}
var DEFAULT_TARGET = "ca.federal.net_tax";

// dist/flags.js
var MARITAL_ALIASES = {
  single: "single",
  married: "married",
  spouse: "married",
  commonlaw: "common-law",
  commonlawpartner: "common-law",
  cl: "common-law",
  separated: "separated",
  divorced: "divorced",
  widowed: "widowed",
  widow: "widowed",
  widower: "widowed"
};
function normalizeMaritalStatus(raw) {
  const key = raw.toLowerCase().replace(/[^a-z]/g, "");
  return MARITAL_ALIASES[key] ?? raw;
}
function normalizeProvince(raw) {
  const up = raw.trim().toUpperCase();
  return PROVINCES.includes(up) ? up : raw;
}
var G_WHO = "Who is filing:";
var G_INCOME = "Income:";
var G_DEDUCT = "Deductions and credits:";
var G_FAMILY = "Family:";
var money20 = (factId, option, key, help, group = G_INCOME) => ({ factId, option, key, help, boolean: false, group });
var FACT_FLAGS = [
  // -- Who is filing --------------------------------------------------------
  {
    factId: "province",
    option: "--province <code>",
    key: "province",
    help: `province/territory of residence on Dec 31 \u2014 ${PROVINCES.join(", ")}`,
    boolean: false,
    group: G_WHO
  },
  {
    factId: "maritalStatus",
    option: "--marital <status>",
    key: "marital",
    help: `marital status on Dec 31 \u2014 ${MARITAL_STATUSES.join(", ")}`,
    boolean: false,
    group: G_WHO
  },
  {
    factId: "birthYear",
    option: "--birth-year <year>",
    key: "birthYear",
    help: "calendar year of birth (exact-age input; the CWB needs it)",
    boolean: false,
    group: G_WHO
  },
  {
    factId: "isAge65OrOlder",
    option: "--age-65",
    key: "age65",
    help: "65 or older at year end (age amount, pension amount)",
    boolean: true,
    group: G_WHO
  },
  {
    factId: "hasDisabilityTaxCert",
    option: "--disability-cert",
    key: "disabilityCert",
    help: "has an approved T2201 disability tax credit certificate",
    boolean: true,
    group: G_WHO
  },
  // -- Family ---------------------------------------------------------------
  money20("spouseNetIncome", "--spouse-income <dollars>", "spouseIncome", "spouse or common-law partner net income (line 23600)", G_FAMILY),
  {
    factId: "spouseIsAge65OrOlder",
    option: "--spouse-age-65",
    key: "spouseAge65",
    help: "spouse is 65 or older at year end",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "spouseWorkingIncome",
    option: "--spouse-working-income <dollars>",
    key: "spouseWorkingIncome",
    help: "eligible spouse's employment and business income for the CWB (Schedule 6 line 5)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "isYukonFirstNationsSettlementLandResident",
    option: "--yukon-first-nations-settlement-land",
    key: "yukonFirstNationsSettlementLand",
    help: "citizen of a self-governing Yukon First Nation resident on settlement land (Form YT432) \u2014 REFUSES",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "uccbIncome",
    option: "--uccb <dollars>",
    key: "uccb",
    help: "universal child care benefit, T1 line 11700 (taxable, but excluded from adjusted income)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "rdspIncome",
    option: "--rdsp-income <dollars>",
    key: "rdspIncome",
    help: "RDSP income, T1 line 12500 (taxable, but excluded from adjusted income)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "politicalContributionsFederal",
    option: "--federal-political-contributions <dollars>",
    key: "federalPoliticalContributions",
    help: "federal political contributions, T1 line 40900 (credit capped at $650)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialPoliticalContributionCredit",
    option: "--prov-political-credit <dollars>",
    key: "provPoliticalCredit",
    help: "provincial political contribution TAX CREDIT from Form 428 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialLabourSponsoredCredit",
    option: "--prov-labour-sponsored-credit <dollars>",
    key: "provLabourSponsoredCredit",
    help: "provincial labour-sponsored / venture capital tax credit (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialForeignTaxCredit",
    option: "--prov-foreign-tax-credit <dollars>",
    key: "provForeignTaxCredit",
    help: "provincial foreign tax credit from Form T2036 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialCaregiverAmount",
    option: "--prov-caregiver <dollars>",
    key: "provCaregiver",
    help: "provincial caregiver amount, Form 428 line 58185/58175/58400 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialInfirmDependantAmount",
    option: "--prov-infirm-dependants <dollars>",
    key: "provInfirmDependants",
    help: "provincial amount for infirm dependants 18+, line 58200 (attested; not ON/BC/YT)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialDisabilityTransferredAmount",
    option: "--prov-disability-transferred <dollars>",
    key: "provDisabilityTransferred",
    help: "provincial disability amount transferred from a dependant, line 58480 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialTuitionTransferredAmount",
    option: "--prov-tuition-transferred <dollars>",
    key: "provTuitionTransferred",
    help: "provincial tuition transferred from a child, line 58600 (attested; not ON/AB/SK)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialAmountsTransferredFromSpouse",
    option: "--prov-transferred-from-spouse <dollars>",
    key: "provTransferredFromSpouse",
    help: "provincial amounts transferred from a spouse, line 58640 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "investmentTaxCreditNonRefundable",
    option: "--investment-tax-credit <dollars>",
    key: "investmentTaxCredit",
    help: "non-refundable investment tax credit, Form T2038(IND) (line 41200)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "labourSponsoredFundsTaxCredit",
    option: "--labour-sponsored-credit <dollars>",
    key: "labourSponsoredCredit",
    help: "federal labour-sponsored funds tax credit, allowable amount (line 41400)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "netRentalIncome",
    option: "--rental-income <dollars>",
    key: "rentalIncome",
    help: "net rental income after expenses, Form T776 (line 12600)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "limitedPartnershipIncome",
    option: "--partnership-income <dollars>",
    key: "partnershipIncome",
    help: "net limited/non-active partnership income (line 12200)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "supportPaymentsReceived",
    option: "--support-received <dollars>",
    key: "supportReceived",
    help: "TAXABLE support payments received (line 12800)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "fhsaIncome",
    option: "--fhsa-income <dollars>",
    key: "fhsaIncome",
    help: "taxable FHSA income, T4FHSA (lines 12905/12906)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "otherIncome",
    option: "--other-income <dollars>",
    key: "otherIncome",
    help: "other income with no line of its own (line 13000)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "taxableScholarshipIncome",
    option: "--scholarship-income <dollars>",
    key: "scholarshipIncome",
    help: "TAXABLE scholarship income net of the s. 56(3) exemption (line 13010)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "registeredPensionPlanDeduction",
    option: "--rpp-deduction <dollars>",
    key: "rppDeduction",
    help: "registered pension plan contributions, T4 box 20 (line 20700)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "fhsaDeduction",
    option: "--fhsa-deduction <dollars>",
    key: "fhsaDeduction",
    help: "FHSA deduction, Schedule 15 (line 20805)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "prppEmployerContributions",
    option: "--prpp-employer <dollars>",
    key: "prppEmployer",
    help: "PRPP employer contributions (line 20810)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "disabilitySupportsDeduction",
    option: "--disability-supports <dollars>",
    key: "disabilitySupports",
    help: "disability supports deduction, Form T929 (line 21500)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "carryingChargesAndInterest",
    option: "--carrying-charges <dollars>",
    key: "carryingCharges",
    help: "carrying charges and investment interest (line 22100)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "explorationAndDevelopmentExpenses",
    option: "--exploration-expenses <dollars>",
    key: "explorationExpenses",
    help: "exploration and development expenses, T1229 (line 22400)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "otherEmploymentExpenses",
    option: "--other-employment-expenses <dollars>",
    key: "otherEmploymentExpenses",
    help: "other employment expenses, Form T777 (line 22900)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "clergyResidenceDeduction",
    option: "--clergy-residence <dollars>",
    key: "clergyResidence",
    help: "clergy residence deduction, Form T1223 (line 23100)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "armedForcesAndPoliceDeduction",
    option: "--armed-forces-deduction <dollars>",
    key: "armedForcesDeduction",
    help: "Armed Forces and police deduction, T4 box 43 (line 24400)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "securityOptionsDeductions",
    option: "--security-options-deduction <dollars>",
    key: "securityOptionsDeduction",
    help: "security options deductions, s. 110(1)(d) (line 24900)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "limitedPartnershipLossesOtherYears",
    option: "--limited-partnership-losses <dollars>",
    key: "limitedPartnershipLosses",
    help: "limited partnership losses of other years (line 25100)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "northernResidentsDeduction",
    option: "--northern-residents <dollars>",
    key: "northernResidents",
    help: "northern residents deductions, Form T2222 (line 25500)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "additionalDeductions",
    option: "--additional-deductions <dollars>",
    key: "additionalDeductions",
    help: "additional deductions, the specify-your-own line (line 25600)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "capitalGainsDeductionQualifyingTransfers",
    option: "--qbt-capital-gains-deduction <dollars>",
    key: "qbtCapitalGainsDeduction",
    help: "capital gains deduction for qualifying business transfers (line 25395)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "workersCompensationBenefits",
    option: "--workers-compensation <dollars>",
    key: "workersCompensation",
    help: "workers' compensation benefits, T5007 box 10 (line 14400)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "socialAssistancePayments",
    option: "--social-assistance <dollars>",
    key: "socialAssistance",
    help: "social assistance payments (line 14500)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "netFederalSupplements",
    option: "--net-federal-supplements <dollars>",
    key: "netFederalSupplements",
    help: "GIS and Allowance, T4A(OAS) box 21 (line 14600)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "splitIncome",
    option: "--split-income <dollars>",
    key: "splitIncome",
    help: "split income of a specified individual, Form T1206 (s. 120.4; taxed at the top rate)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "creditsAttributableToSplitIncome",
    option: "--credits-on-split-income <dollars>",
    key: "creditsOnSplitIncome",
    help: "s. 121/126 credits attributable to the split income (element D of the s. 120.4(3) floor)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "eiPremiumsPayableOnSelfEmployment",
    option: "--ei-payable-self-employment <dollars>",
    key: "eiPayableSelfEmployment",
    help: "EI premiums payable on self-employment, Schedule 13 (line 42120; registered filers only)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "boardingSchoolOrOvernightCampExpenses",
    option: "--boarding-school-camp <dollars>",
    key: "boardingSchoolCamp",
    help: "portion of child care that is boarding school or overnight camp (s. 63(1) weekly cap)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "boardingSchoolOrOvernightCampWeeks",
    option: "--boarding-school-camp-weeks <n>",
    key: "boardingSchoolCampWeeks",
    help: "weeks of boarding school or overnight camp attendance",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "isUnder18ForDisabilityAmount",
    option: "--disability-claimant-under-18",
    key: "disabilityClaimantUnder18",
    help: "the disability claimant was under 18 at year end (adds the line 31600/58440 supplement)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "childCareAndAttendantCareExpensesClaimed",
    option: "--care-expenses-claimed <dollars>",
    key: "careExpensesClaimed",
    help: "child care and attendant care claimed for the disability claimant (reduces the supplement)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "medicalExpensesOtherDependants",
    option: "--medical-other-dependants <dollars>",
    key: "medicalOtherDependants",
    help: "allowable medical expenses for other dependants, line 33199/58729 (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialOtherTaxCredits",
    option: "--prov-other-credits <dollars>",
    key: "provOtherCredits",
    help: "remaining provincial Part C credits \u2014 logging, farm donation, T1237, direct equity (attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "provincialForm479Credits",
    option: "--form-479-credits <dollars>",
    key: "form479Credits",
    help: "refundable provincial credits from Form 479 (line 47900)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "currentYearLossesFromOfficeEmploymentBusinessOrProperty",
    option: "--current-year-losses <dollars>",
    key: "currentYearLosses",
    help: "current-year loss from an office, employment, business or property (para. 3(d), positive)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "hasNonSpouseSupportingPerson",
    option: "--non-spouse-supporting-person",
    key: "nonSpouseSupportingPerson",
    help: "a s. 63(3) supporting person other than a spouse resided with you (limbs (a) or (c))",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "nonSpouseSupportingPersonNetIncome",
    option: "--supporting-person-income <dollars>",
    key: "supportingPersonIncome",
    help: "net income of the lowest-earning non-spouse s. 63(3) supporting person",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "unusedTuitionCarryforward",
    option: "--unused-tuition-carryforward <dollars>",
    key: "unusedTuitionCarryforward",
    help: "unused federal tuition from your notice of assessment (Schedule 11 line 9)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "volunteerFirefighterHours",
    option: "--volunteer-firefighter-hours <n>",
    key: "volunteerFirefighterHours",
    help: "hours of eligible volunteer firefighting (s. 118.06; added to search-and-rescue hours)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "searchAndRescueVolunteerHours",
    option: "--search-rescue-hours <n>",
    key: "searchRescueHours",
    help: "hours of eligible search and rescue volunteering (s. 118.07; 200 combined qualifies)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "spouseIsDependentDueToInfirmity",
    option: "--spouse-infirm",
    key: "spouseInfirm",
    help: "spouse dependent by reason of infirmity (s. 118(1)(a) element C, +$2,687)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "eligibleDependantIsInfirm",
    option: "--eligible-dependant-infirm",
    key: "eligibleDependantInfirm",
    help: "eligible dependant dependent by reason of infirmity (s. 118(1)(b) element D)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "eligibleDependantIsAge18OrOlder",
    option: "--eligible-dependant-18-or-older",
    key: "eligibleDependant18OrOlder",
    help: "eligible dependant was 18 or older at year end (gates line 30425)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "numInfirmChildrenUnder18",
    option: "--infirm-children-under-18 <n>",
    key: "infirmChildrenUnder18",
    help: "infirm children under 18 for the line 30500 caregiver amount (s. 118(1)(b.1))",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "canadaCaregiverAmountOtherDependants",
    option: "--caregiver-other-dependants <dollars>",
    key: "caregiverOtherDependants",
    help: "total Canada caregiver amount for other infirm dependants 18+ (line 30450, attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "disabilityAmountTransferredFromDependant",
    option: "--disability-transferred <dollars>",
    key: "disabilityTransferred",
    help: "disability amount transferred from a dependant (line 31800, attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "tuitionAmountTransferredFromChild",
    option: "--tuition-transferred <dollars>",
    key: "tuitionTransferred",
    help: "tuition transferred from a child or grandchild (line 32400, attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "amountsTransferredFromSpouse",
    option: "--transferred-from-spouse <dollars>",
    key: "transferredFromSpouse",
    help: "amounts transferred from a spouse, Schedule 2 (line 32600, attested)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "claimsHomeBuyersAmount",
    option: "--home-buyers",
    key: "homeBuyers",
    help: "qualifies for the home buyers' amount (s. 118.05, flat $10,000)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "homeAccessibilityExpenses",
    option: "--home-accessibility <dollars>",
    key: "homeAccessibility",
    help: "home accessibility renovation expenses (s. 118.041, capped at $20,000)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numAdoptedChildren",
    option: "--adopted-children <n>",
    key: "adoptedChildren",
    help: "eligible children whose adoption period ended in the year (caps line 31300 at $19,580 each)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "adoptionExpenses",
    option: "--adoption-expenses <dollars>",
    key: "adoptionExpenses",
    help: "eligible adoption expenses net of reimbursements (s. 118.01) \u2014 REFUSES, indexed cap not pinned",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "spouseHasDisabilityTaxCert",
    option: "--spouse-disability",
    key: "spouseDisability",
    help: "spouse has an approved T2201 disability certificate (Manitoba Schedule MB428-A line 6)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "numDependentChildrenUnder19",
    option: "--dependent-children-under-19 <n>",
    key: "dependentChildrenUnder19",
    help: "dependent children under 19 at year end (Saskatchewan and Nova Scotia per-child amounts)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numDisabledDependantsOver18",
    option: "--disabled-dependants-over-18 <n>",
    key: "disabledDependantsOver18",
    help: "dependants 19 or older with a disability certificate (Manitoba Schedule MB428-A line 8)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "hasEligibleDependant",
    option: "--eligible-dependant",
    key: "eligibleDependant",
    help: "claiming the amount for an eligible dependant (line 30400)",
    boolean: true,
    group: G_FAMILY
  },
  money20("eligibleDependantNetIncome", "--dependant-income <dollars>", "dependantIncome", "eligible dependant net income", G_FAMILY),
  {
    factId: "numChildrenUnder7",
    option: "--children-under-7 <n>",
    key: "childrenUnder7",
    help: "children under 7 at year end (s. 63 child care, $8,000 each)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numOtherEligibleChildren",
    option: "--other-children <n>",
    key: "otherChildren",
    help: "other eligible children for child care (s. 63, $5,000 each)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numChildrenWithDisabilityCert",
    option: "--children-with-dtc <n>",
    key: "childrenWithDtc",
    help: "children with a disability certificate (s. 63, $11,000 each)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numDependantsUnder19",
    option: "--dependants-under-19 <n>",
    key: "dependantsUnder19",
    help: "dependants under 19 at year end",
    boolean: false,
    group: G_FAMILY
  },
  // -- Income ---------------------------------------------------------------
  money20("employmentIncome", "--employment <dollars>", "employment", "employment income, T4 box 14 (line 10100)"),
  money20("selfEmploymentIncome", "--self-employment <dollars>", "selfEmployment", "net self-employment income (lines 13500-14300)"),
  money20("interestIncome", "--interest <dollars>", "interest", "interest and other investment income (line 12100)"),
  money20("eligibleDividends", "--eligible-dividends <dollars>", "eligibleDividends", "ACTUAL eligible dividends received \u2014 the 38% gross-up is applied"),
  money20("nonEligibleDividends", "--non-eligible-dividends <dollars>", "nonEligibleDividends", "ACTUAL non-eligible dividends \u2014 the 15% gross-up is applied"),
  money20("capitalGains", "--capital-gains <dollars>", "capitalGains", "capital gains before the 1/2 inclusion (Schedule 3); losses refuse"),
  money20("taxablePensionIncome", "--pension <dollars>", "pension", "taxable pension and superannuation income (line 11500)"),
  money20("rrspWithdrawals", "--rrsp-withdrawals <dollars>", "rrspWithdrawals", "RRSP withdrawals included in income (line 12900)"),
  money20("cppQppBenefits", "--cpp-benefits <dollars>", "cppBenefits", "CPP or QPP benefits received (line 11400)"),
  money20("oasBenefits", "--oas <dollars>", "oas", "Old Age Security pension received (line 11300)"),
  money20("eiBenefits", "--ei-benefits <dollars>", "eiBenefits", "Employment Insurance benefits received (line 11900)"),
  // -- Deductions and credits ----------------------------------------------
  money20("rrspDeduction", "--rrsp <dollars>", "rrsp", "RRSP deduction claimed (line 20800); room is attested, not checked", G_DEDUCT),
  money20("unionDues", "--union-dues <dollars>", "unionDues", "annual union and professional dues (line 21200)", G_DEDUCT),
  money20("childcareExpenses", "--childcare <dollars>", "childcare", "child care expenses paid (line 21400)", G_DEDUCT),
  money20("tuitionFees", "--tuition <dollars>", "tuition", "eligible tuition fees, T2202 (line 32300)", G_DEDUCT),
  money20("medicalExpenses", "--medical <dollars>", "medical", "eligible medical expenses (line 33099)", G_DEDUCT),
  money20("charitableDonations", "--donations <dollars>", "donations", "charitable donations and gifts (Schedule 9)", G_DEDUCT),
  money20("studentLoanInterest", "--student-loan-interest <dollars>", "studentLoanInterest", "interest paid on student loans (line 31900)", G_DEDUCT),
  money20("cppContributionsPaid", "--cpp-paid <dollars>", "cppPaid", "CPP/QPP contributions through employment (T4 boxes 16/17)", G_DEDUCT),
  money20("eiPremiumsPaid", "--ei-paid <dollars>", "eiPaid", "EI premiums through employment (T4 box 18)", G_DEDUCT),
  // -- Conditional qualification: asked only when they apply ----------------
  // These exist because a rule turned on a condition the catalogue could not
  // see, and the rule refused or approximated in consequence. Each defaults to
  // the value that makes it a NON-question for a filer it does not concern.
  {
    factId: "spouseIsEligibleIndividualForCwb",
    option: "--spouse-cwb-eligible",
    key: "spouseCwbEligible",
    help: "spouse independently qualifies as a CWB eligible individual (s. 122.7(1))",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "supportingPersonQualifyingWeeks",
    option: "--supporting-person-weeks <n>",
    key: "supportingPersonWeeks",
    help: "weeks a supporting person was at school, infirm, confined or separated (s. 63(2), Form T778)",
    boolean: false,
    group: G_FAMILY
  },
  money20("eiSpecialBenefits", "--ei-special <dollars>", "eiSpecial", "of the EI received, the SPECIAL portion \u2014 sickness, maternity, parental, compassionate (EI Act s. 145(1)(a) excludes it from the repayment base)"),
  money20("electedSplitPensionAmount", "--split-pension <dollars>", "splitPension", "elected split-pension amount, Form T1032 (s. 60.03)", G_DEDUCT),
  {
    factId: "isPensionSplitTransferee",
    option: "--pension-transferee",
    key: "pensionTransferee",
    help: "this return RECEIVES the split pension (includes it) rather than transfers it",
    boolean: true,
    group: G_DEDUCT
  },
  money20("movingExpenses", "--moving <dollars>", "moving", "moving expenses for an eligible relocation (s. 62, line 21900)", G_DEDUCT),
  money20("incomeAtNewWorkLocation", "--income-at-new-location <dollars>", "incomeAtNewLocation", "income earned at the new work location \u2014 caps the moving deduction", G_DEDUCT),
  money20("minimumTaxCarryoverAvailable", "--amt-carryover <dollars>", "amtCarryover", "unused AMT from the 7 prior years (s. 120.2, line 40427)", G_DEDUCT),
  money20("nonCapitalLossesOtherYears", "--non-capital-losses <dollars>", "nonCapitalLosses", "non-capital losses of other years claimed (s. 111(1)(a), line 25200)", G_DEDUCT),
  money20("capitalGainsDeduction", "--capital-gains-deduction <dollars>", "capitalGainsDeduction", "lifetime capital gains exemption claimed (s. 110.6, line 25400)", G_DEDUCT),
  money20("foreignNonBusinessIncome", "--foreign-income <dollars>", "foreignIncome", "net foreign non-business income (s. 126(1))"),
  money20("foreignNonBusinessTaxPaid", "--foreign-tax <dollars>", "foreignTax", "non-business income tax paid to a foreign country (line 40500)", G_DEDUCT),
  money20("advancedCwbReceived", "--acwb-received <dollars>", "acwbReceived", "advanced CWB received, RC210 boxes 10 + 11 (line 41500)", G_DEDUCT),
  money20("eligibleEducatorSupplies", "--educator-supplies <dollars>", "educatorSupplies", "eligible educator teaching supplies, max $1,000 counts (s. 122.9)", G_DEDUCT),
  money20("mhrtcQualifyingExpenditure", "--mhrtc-expenditure <dollars>", "mhrtcExpenditure", "multigenerational home renovation qualifying expenditure (s. 122.92)", G_DEDUCT),
  money20("trainingAmountLimit", "--training-limit <dollars>", "trainingLimit", "Canada training credit limit from your notice of assessment (s. 122.91)", G_DEDUCT),
  money20("investmentTaxCreditRefund", "--itc-refund <dollars>", "itcRefund", "refundable investment tax credit, Form T2038(IND) (line 45400)", G_DEDUCT),
  money20("partXII2TaxCredit", "--part-xii2-credit <dollars>", "partXii2Credit", "Part XII.2 tax credit, T3 box 38 / T5013 box 209 (line 45600)", G_DEDUCT),
  money20("employeeGstHstRebate", "--gst-rebate <dollars>", "gstRebate", "employee and partner GST/HST rebate, Form GST370 (line 45700)", G_DEDUCT),
  money20("journalismLabourTaxCredit", "--journalism-credit <dollars>", "journalismCredit", "Canadian journalism labour tax credit, T5013 box 236 (line 47555)", G_DEDUCT),
  money20("fuelChargeProceedsToFarmers", "--fuel-charge-credit <dollars>", "fuelChargeCredit", "return of fuel charge proceeds to farmers, Form T2043 (line 47556)", G_DEDUCT),
  money20("taxPaidByInstalments", "--instalments <dollars>", "instalments", "tax paid by instalments (line 47600)", G_DEDUCT),
  {
    factId: "numCcbChildrenUnder6",
    option: "--ccb-children-under-6 <n>",
    key: "ccbChildrenUnder6",
    help: "qualified dependants under 6 for the Canada Child Benefit (s. 122.6)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numCcbChildren6to17",
    option: "--ccb-children-6-17 <n>",
    key: "ccbChildren6to17",
    help: "qualified dependants aged 6 to 17 for the Canada Child Benefit",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "numCcbChildrenWithDisabilityCert",
    option: "--ccb-children-with-dtc <n>",
    key: "ccbChildrenWithDtc",
    help: "qualified dependants eligible for the disability tax credit (Child Disability Benefit)",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "hasGstcQualifiedRelation",
    option: "--gstc-spouse",
    key: "gstcSpouse",
    help: "had a cohabiting spouse at the START of the benefit month (GST credit; not Dec 31)",
    boolean: true,
    group: G_FAMILY
  },
  {
    factId: "numGstcQualifiedDependants",
    option: "--gstc-dependants <n>",
    key: "gstcDependants",
    help: "qualified dependants under 19 for the GST credit (s. 122.5(1))",
    boolean: false,
    group: G_FAMILY
  },
  {
    factId: "isSharedCustodyParent",
    option: "--shared-custody",
    key: "sharedCustody",
    help: "shared-custody parent \u2014 benefits are halved (s. 122.5(3.06))",
    boolean: true,
    group: G_FAMILY
  },
  money20("capitalLosses", "--capital-losses <dollars>", "capitalLosses", "capital losses before the 1/2 inclusion (Schedule 3), as a positive number"),
  money20("netCapitalLossesOtherYears", "--net-capital-losses-other-years <dollars>", "netCapitalLossesOtherYears", "net capital losses of other years claimed (line 25300)", G_DEDUCT),
  money20("businessInvestmentLosses", "--business-investment-losses <dollars>", "businessInvestmentLosses", "business investment losses before the 1/2 inclusion (s. 39(1)(c))"),
  {
    factId: "paidRegularEiBenefitsInPriorTenYears",
    option: "--no-prior-ei",
    key: "noPriorEi",
    help: "paid regular EI for LESS than one week in the prior ten years \u2014 exempt from the s. 145 repayment",
    boolean: true,
    setValue: false,
    group: G_DEDUCT
  },
  money20("pensionableEmploymentEarnings", "--pensionable-earnings <dollars>", "pensionableEarnings", "pensionable employment earnings, T4 box 26 \u2014 needed only with BOTH employment and self-employment income", G_DEDUCT),
  {
    factId: "hasPermanentEstablishmentOutsideProvince",
    option: "--pe-outside-province",
    key: "peOutsideProvince",
    help: "had a business establishment outside the province of residence (Form T2203)",
    boolean: true,
    group: G_WHO
  },
  money20("incomeEarnedInProvinceOfResidence", "--income-in-province <dollars>", "incomeInProvince", "income allocated to the province of residence \u2014 read only with --pe-outside-province", G_WHO),
  money20("incomeTaxDeducted", "--tax-deducted <dollars>", "taxDeducted", "income tax deducted at source, T4 box 22 (line 43700) \u2014 only needed to ask what is owed or refunded", G_DEDUCT)
];
var BY_FACT = /* @__PURE__ */ new Map();
for (const f of FACT_FLAGS) {
  if (!BY_FACT.has(f.factId))
    BY_FACT.set(f.factId, f);
}
function flagFor(factId) {
  return BY_FACT.get(factId)?.option;
}
function factsFromOptions(opts) {
  const out = {};
  for (const f of FACT_FLAGS) {
    const v = opts[f.key];
    if (f.boolean) {
      if (v === true)
        out[f.factId] = f.setValue ?? true;
    } else if (v !== void 0) {
      let value = v;
      if (typeof v === "string") {
        if (f.factId === "maritalStatus") {
          value = normalizeMaritalStatus(v);
          if (!MARITAL_STATUSES.includes(value)) {
            throw new FactValidationError(`"${v}" is not a marital status \u2014 use one of ${MARITAL_STATUSES.join(", ")}`);
          }
        }
        if (f.factId === "province") {
          value = normalizeProvince(v);
          if (!PROVINCES.includes(value)) {
            throw new FactValidationError(`"${v}" is not a province or territory \u2014 use a CRA two-letter code: ${PROVINCES.join(", ")}`);
          }
        }
      }
      out[f.factId] = value;
    }
  }
  return out;
}

// dist/render/format.js
function formatMoney(cents2) {
  let n = typeof cents2 === "bigint" ? cents2 : BigInt(cents2);
  const sign = n < 0n ? "-" : "";
  if (n < 0n)
    n = -n;
  const dollars = n / 100n;
  const rem = (n % 100n).toString().padStart(2, "0");
  const grouped = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}$${grouped}.${rem}`;
}
function formatValue(tv) {
  switch (tv.type) {
    case "money":
      return formatMoney(tv.value);
    case "int":
      return String(tv.value);
    case "bool":
      return tv.value ? "true" : "false";
    case "enum":
      return String(tv.value);
  }
}
function formatAnswer(tv) {
  if (tv.type === "money" && BigInt(tv.value) < 0n) {
    return `${formatMoney(tv.value)} (refund)`;
  }
  return formatValue(tv);
}

// dist/render/output.js
var import_picocolors = __toESM(require_picocolors(), 1);
var EXIT = {
  OK: 0,
  ERROR: 1,
  NEEDS_FACTS: 2,
  NOT_COVERED: 3
};
function hintFor(err) {
  switch (err.code) {
    case "NEEDS_FACTS": {
      const flags = err.missing.map((m) => flagFor(m.factId)).filter(Boolean).join(" ");
      return flags ? `Add ${flags} (or put the facts in your --facts file), then re-run. \`opentax facts\` lists every input.` : "Provide the listed facts and re-run. `opentax facts` lists every input.";
    }
    case "NO_APPLICABLE_RULE":
      return "The corpus has no rule for this date or case. Check `opentax corpus list`, or see CONTRIBUTING.md to add coverage.";
    case "UNHANDLED_ENUM_CASE":
      return "This situation isn't encoded yet, so the engine refuses instead of guessing. See the coverage table in the README, or CONTRIBUTING.md to add it.";
    case "NOT_MODELED":
      return "The corpus deliberately does not model this region of the law yet (the rule says why). The refusal is the correct answer \u2014 do not approximate around it.";
    case "FACT_INVALID":
      return "Fix the input value. `opentax facts` shows the expected type of every fact.";
    default:
      return "This looks like invalid input or a bug \u2014 please open an issue with the command you ran.";
  }
}
function exitCodeFor(err) {
  if (err instanceof NeedsFactsError)
    return EXIT.NEEDS_FACTS;
  if (err instanceof NoApplicableRuleError)
    return EXIT.NOT_COVERED;
  if (err instanceof UnhandledEnumCaseError)
    return EXIT.NOT_COVERED;
  if (err instanceof NotModeledError)
    return EXIT.NOT_COVERED;
  return EXIT.ERROR;
}
function emitError(err, json) {
  const code = exitCodeFor(err);
  if (!(err instanceof OpenTaxError)) {
    const message = err instanceof Error ? err.message : String(err);
    if (json) {
      print({ ok: false, error: { code: "ERROR", message, data: {}, hint: hintForGeneric() } });
    } else {
      console.error(import_picocolors.default.red(`
error: ${message}
`));
    }
    return code;
  }
  if (json) {
    print({ ok: false, error: { ...err.toJSON(), hint: hintFor(err) } });
    return code;
  }
  if (err instanceof NeedsFactsError) {
    console.error(import_picocolors.default.red("\nCannot answer without these facts:"));
    for (const m of err.missing) {
      const kind = m.type === "enum" && m.enumValues ? `enum: ${m.enumValues.join("|")}` : m.type === "money" ? "dollars" : m.type;
      const flag = flagFor(m.factId);
      console.error(`  ${import_picocolors.default.red("\u2717")} ${import_picocolors.default.bold(m.factId)} (${kind})${flag ? import_picocolors.default.dim(`  \u2192 ${flag}`) : ""}`);
      console.error(`     ${import_picocolors.default.dim(m.description)}`);
    }
    console.error(import_picocolors.default.dim(`
${hintFor(err)}
`));
    return code;
  }
  console.error(import_picocolors.default.red(`
${err.code}: ${err.message}`));
  console.error(import_picocolors.default.dim(`${hintFor(err)}
`));
  return code;
}
function hintForGeneric() {
  return "This looks like invalid input or a bug \u2014 please open an issue with the command you ran.";
}
function print(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

// dist/commands/check.js
function runCheck(flags) {
  const corpus = getCorpus();
  const asOf = flags.asOf ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  let plain = {};
  if (flags.facts) {
    try {
      plain = JSON.parse(readFileSync(flags.facts, "utf8"));
    } catch (err) {
      return emitError(new Error(`cannot read facts file ${flags.facts}: ${err.message}`), flags.json);
    }
  }
  try {
    Object.assign(plain, factsFromOptions(flags));
    const target = flags.target ?? (plain.federalTaxWithheld !== void 0 ? "us.federal.balance_due" : DEFAULT_TARGET);
    const expected = parseDollars(flags.expect);
    const tolerance = parseDollars(flags.tolerance ?? "1");
    const facts2 = coerceFacts(corpus, plain);
    const { value, proof } = evaluate(corpus, facts2, { asOf, target });
    if (value.type !== "money") {
      return emitError(new Error(`check requires a money-valued target, got ${value.type}`), flags.json);
    }
    const actual = value.cents;
    const diff = actual - expected;
    const abs = diff < 0n ? -diff : diff;
    const verified = abs <= tolerance;
    if (flags.proof) {
      writeFileSync(flags.proof, JSON.stringify(proof, null, 2) + "\n");
    }
    if (flags.json) {
      print({
        ok: true,
        verdict: verified ? "verified" : "refuted",
        target,
        asOf,
        claimed: expected.toString(),
        actual: actual.toString(),
        formattedClaimed: formatMoney(expected),
        formattedActual: formatMoney(actual),
        differenceCents: diff.toString(),
        toleranceCents: tolerance.toString(),
        assumptions: proof.assumptions,
        corpusMerkleRoot: proof.corpus.merkleRoot,
        artifactHash: proof.artifactHash
      });
      return verified ? EXIT.OK : EXIT.ERROR;
    }
    console.log();
    if (verified) {
      console.log(`${import_picocolors2.default.green("\u2713 VERIFIED")}  claimed ${import_picocolors2.default.bold(formatMoney(expected))} \u2014 the corpus derives ${import_picocolors2.default.bold(formatMoney(actual))}${abs > 0n ? import_picocolors2.default.dim(` (within $${(Number(tolerance) / 100).toFixed(2)} tolerance)`) : ""}`);
    } else {
      console.log(`${import_picocolors2.default.red("\u2717 REFUTED")}   claimed ${import_picocolors2.default.bold(formatMoney(expected))}, but the law derives ${import_picocolors2.default.bold(import_picocolors2.default.red(formatMoney(actual)))} ${import_picocolors2.default.dim(`(off by ${formatMoney(abs)})`)}`);
      console.log(import_picocolors2.default.dim(`  run \`opentax eval\` with the same inputs for the full cited derivation`));
    }
    if (proof.assumptions.length > 0) {
      console.log(import_picocolors2.default.dim(`  ${proof.assumptions.length} assumption(s) \u2014 if the taxpayer's situation differs, pass the real facts`));
    }
    console.log(import_picocolors2.default.dim(`  corpus ${proof.corpus.merkleRoot.slice(0, 23)}\u2026`));
    console.log();
    return verified ? EXIT.OK : EXIT.ERROR;
  } catch (err) {
    return emitError(err, flags.json);
  }
}

// dist/commands/corpus.js
var import_picocolors3 = __toESM(require_picocolors(), 1);
function runCorpusExport() {
  const corpus = getCorpus();
  print({
    name: corpusInput.name,
    version: corpusInput.version,
    merkleRoot: corpus.merkleRoot,
    rules: corpusInput.rules,
    facts: corpusInput.facts
  });
  return EXIT.OK;
}
function runCorpusHash(flags = {}) {
  const corpus = getCorpus();
  if (flags.json) {
    print({
      ok: true,
      name: corpus.name,
      version: corpus.version,
      ruleCount: corpus.rules.length,
      factCount: corpus.facts.length,
      merkleRoot: corpus.merkleRoot
    });
    return EXIT.OK;
  }
  console.log(`${corpus.name}@${corpus.version}`);
  console.log(`${corpus.rules.length} rules, ${corpus.facts.length} facts`);
  console.log(corpus.merkleRoot);
  return EXIT.OK;
}
function runCorpusList(flags) {
  const corpus = getCorpus();
  const rules2 = flags.asOf ? corpus.rules.filter((r) => r.effectiveFrom <= flags.asOf && (r.effectiveTo === void 0 || flags.asOf < r.effectiveTo)) : corpus.rules;
  const sorted = [...rules2].sort((a, b) => a.id.localeCompare(b.id) || a.version - b.version);
  if (flags.json) {
    print({
      ok: true,
      merkleRoot: corpus.merkleRoot,
      rules: sorted.map((r) => ({
        id: r.id,
        version: r.version,
        title: r.title,
        citation: r.citation,
        effectiveFrom: r.effectiveFrom,
        ...r.effectiveTo ? { effectiveTo: r.effectiveTo } : {},
        ...r.overrides ? { overrides: r.overrides } : {},
        hash: corpus.ruleHashes.get(`${r.id}@${r.version}`)
      }))
    });
    return EXIT.OK;
  }
  console.log();
  for (const r of sorted) {
    console.log(`${import_picocolors3.default.bold(r.id)} ${import_picocolors3.default.dim(`v${r.version}`)}  ${import_picocolors3.default.dim(`[${r.effectiveFrom}, ${r.effectiveTo ?? "open"})`)}`);
    console.log(`  ${r.title} ${import_picocolors3.default.dim(`\u2014 ${r.citation.source}`)}`);
  }
  console.log();
  console.log(import_picocolors3.default.dim(`${sorted.length} rules \xB7 ${corpus.merkleRoot}`));
  return EXIT.OK;
}

// dist/commands/eval.js
var import_picocolors6 = __toESM(require_picocolors(), 1);
import { readFileSync as readFileSync2, writeFileSync as writeFileSync2 } from "node:fs";

// dist/render/summary.js
var import_picocolors4 = __toESM(require_picocolors(), 1);
function findNode(root, ruleId) {
  if (root.ruleId === ruleId || root.resolvedFrom === ruleId)
    return root;
  for (const child of root.children ?? []) {
    const hit = findNode(child, ruleId);
    if (hit)
      return hit;
  }
  return null;
}
function centsOf(root, ruleId) {
  const node = findNode(root, ruleId);
  if (!node || node.value.type !== "money")
    return null;
  return BigInt(node.value.value);
}
var STATUS_LABEL = {
  single: "Single",
  mfj: "Married filing jointly",
  mfs: "Married filing separately",
  hoh: "Head of household",
  qss: "Qualifying surviving spouse"
};
function renderSummary(proof) {
  const withholdingMode = proof.target === "us.federal.balance_due";
  if (proof.target !== "us.federal.net_tax" && !withholdingMode)
    return null;
  const root = proof.root;
  const agi = centsOf(root, "us.federal.agi");
  const stdDed = centsOf(root, "us.federal.standard_deduction");
  const senior = centsOf(root, "us.federal.senior_deduction") ?? 0n;
  const tips = centsOf(root, "us.federal.tips_deduction") ?? 0n;
  const overtime = centsOf(root, "us.federal.overtime_deduction") ?? 0n;
  const carLoan = centsOf(root, "us.federal.car_loan_interest_deduction") ?? 0n;
  const charity = centsOf(root, "us.federal.charitable_deduction_nonitemizer") ?? 0n;
  const qbi = centsOf(root, "us.federal.qbi_deduction") ?? 0n;
  const taxable = centsOf(root, "us.federal.taxable_income");
  const before = centsOf(root, "us.federal.income_tax_before_credits");
  const amt = centsOf(root, "us.federal.amt") ?? 0n;
  const ctc = centsOf(root, "us.federal.ctc") ?? 0n;
  const education = centsOf(root, "us.federal.education.nonrefundable") ?? 0n;
  const refundable = centsOf(root, "us.federal.refundable_credits") ?? 0n;
  const otherTaxes = centsOf(root, "us.federal.other_taxes") ?? 0n;
  const net = withholdingMode ? centsOf(root, "us.federal.net_tax") ?? 0n : BigInt(root.value.value);
  if (agi === null || stdDed === null || taxable === null || before === null) {
    return null;
  }
  const elected = centsOf(root, "us.federal.deduction_election");
  const itemized = centsOf(root, "us.federal.itemized_deductions") ?? 0n;
  const standardSide = stdDed + charity;
  const itemizing = elected !== null && itemized > standardSide;
  const deductions = (elected ?? standardSide) + senior + tips + overtime + carLoan + qbi;
  const dedParts = [
    itemizing ? "itemized deductions" : null,
    !itemizing && stdDed > 0n ? "standard deduction" : null,
    senior > 0n ? "senior deduction" : null,
    tips > 0n ? "tips deduction" : null,
    overtime > 0n ? "overtime deduction" : null,
    carLoan > 0n ? "car loan interest" : null,
    !itemizing && charity > 0n ? "charitable deduction" : null,
    qbi > 0n ? "QBI deduction" : null
  ].filter(Boolean);
  const creditParts = [
    education > 0n ? "education credits" : null,
    ctc > 0n ? "child tax credit" : null,
    refundable > 0n ? "refundable credits" : null
  ].filter(Boolean);
  const statusNode = findNode(root, "us.federal.income_tax_before_credits");
  const statusTag = statusNode?.inputs?.filingStatus?.value !== void 0 ? STATUS_LABEL[String(statusNode.inputs.filingStatus.value)] : null;
  const year = proof.asOf.slice(0, 4);
  const money21 = (c12) => formatMoney(c12).padStart(14);
  const lines = [];
  lines.push(import_picocolors4.default.bold(`${statusTag ?? "Taxpayer"} \xB7 tax year ${year}`));
  lines.push("");
  lines.push(`  Income               ${money21(agi)}`);
  lines.push(`  \u2212 Deductions         ${money21(deductions)}${dedParts.length ? import_picocolors4.default.dim(`   (${dedParts.join(" + ")})`) : ""}`);
  lines.push(`  = Taxable income     ${money21(taxable)}`);
  lines.push(`  Tax before credits   ${money21(before)}`);
  if (amt > 0n) {
    lines.push(`  + Alternative min tax${money21(amt)}${import_picocolors4.default.dim("   (Form 6251)")}`);
  }
  lines.push(`  \u2212 Credits            ${money21(education + ctc + refundable)}${creditParts.length ? import_picocolors4.default.dim(`   (${creditParts.join(" + ")})`) : ""}`);
  if (otherTaxes > 0n) {
    lines.push(`  + Other taxes        ${money21(otherTaxes)}${import_picocolors4.default.dim("   (SE tax / Add'l Medicare / NIIT)")}`);
  }
  const row = (label, amount, paint = (s) => s) => `  ${paint(label.padEnd(21))}${paint(money21(amount))}`;
  lines.push(import_picocolors4.default.dim("  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500"));
  if (net < 0n) {
    lines.push(row("Your refund", -net, (s) => import_picocolors4.default.bold(import_picocolors4.default.green(s))));
  } else {
    const rateLabel = agi > 0n ? import_picocolors4.default.dim(`   (${(Number(net * 1000n / agi) / 10).toFixed(1)}% of income)`) : "";
    lines.push(row(withholdingMode ? "Tax for the year" : "You owe", net, import_picocolors4.default.bold) + rateLabel);
  }
  if (withholdingMode) {
    const balance = BigInt(root.value.value);
    const withheld = net - balance;
    const aprilOf = String(Number(year) + 1);
    lines.push(row("\u2212 Withheld so far", withheld));
    lines.push(import_picocolors4.default.dim("  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500"));
    if (balance < 0n) {
      lines.push(row("Refund expected", -balance, (s) => import_picocolors4.default.bold(import_picocolors4.default.green(s))) + import_picocolors4.default.dim(`   (April ${aprilOf})`));
    } else {
      lines.push(row("Balance due", balance, (s) => import_picocolors4.default.bold(import_picocolors4.default.yellow(s))) + import_picocolors4.default.dim(`   (April ${aprilOf})`));
    }
  }
  return lines.join("\n");
}

// dist/render/tree.js
var import_picocolors5 = __toESM(require_picocolors(), 1);
function renderProof(proof, opts) {
  const lines = [];
  const seen = /* @__PURE__ */ new Set();
  lines.push(`${import_picocolors5.default.bold(proof.target)}  ${import_picocolors5.default.bold(import_picocolors5.default.green(formatAnswer(proof.root.value)))}`);
  lines.push(import_picocolors5.default.dim(`as of ${proof.asOf}`));
  renderChildrenOf(proof.root, "", lines, seen, true);
  if (proof.assumptions.length > 0) {
    lines.push("");
    const boring = (v) => v.type === "money" && v.value === "0" || v.type === "int" && v.value === "0" || v.type === "bool" && v.value === false;
    const interesting = proof.assumptions.filter((a) => !boring(a.value));
    const folded = proof.assumptions.length - interesting.length;
    const showAll = opts?.allAssumptions || interesting.length === proof.assumptions.length;
    const shown = showAll ? proof.assumptions : interesting;
    if (!showAll && interesting.length === 0) {
      lines.push(import_picocolors5.default.yellow(`Assumptions (${proof.assumptions.length}): `) + import_picocolors5.default.dim("every default was $0/none \u2014 pass the real facts if your situation differs (--assumptions lists them)"));
    } else {
      lines.push(import_picocolors5.default.yellow(`Assumptions (${proof.assumptions.length}):`));
      for (const a of shown) {
        lines.push(`  ${import_picocolors5.default.yellow("\u2022")} ${a.factId} = ${formatValue(a.value)} ${import_picocolors5.default.dim(`\u2014 ${a.rationale}`)}`);
      }
      if (!showAll && folded > 0) {
        lines.push(import_picocolors5.default.dim(`  \u2026 and ${folded} more defaults, all $0/none (--assumptions lists them)`));
      }
    }
  }
  lines.push("");
  lines.push(import_picocolors5.default.dim(`corpus ${proof.corpus.name}@${proof.corpus.version}  ${proof.corpus.merkleRoot.slice(0, 23)}\u2026`));
  lines.push(import_picocolors5.default.dim(`artifact ${proof.artifactHash.slice(0, 23)}\u2026`));
  return lines.join("\n");
}
function renderChildrenOf(node, prefix, lines, seen, isRoot = false) {
  if (node.kind === "rule" && node.title) {
    const cite = node.citation ? `  [${node.citation.source}]` : "";
    lines.push(`${prefix}${isRoot ? "" : ""}${import_picocolors5.default.dim(`\xB7 ${node.title}${cite}`)}`);
  }
  const kids = node.children ?? [];
  kids.forEach((child, i) => {
    renderNode(child, prefix, i === kids.length - 1, lines, seen);
  });
}
function renderNode(node, prefix, isLast, lines, seen) {
  const connector = isLast ? "\u2514\u2500 " : "\u251C\u2500 ";
  const childPrefix = prefix + (isLast ? "   " : "\u2502  ");
  if (node.kind === "fact") {
    lines.push(`${prefix}${connector}${import_picocolors5.default.cyan("fact")} ${node.factId} = ${formatValue(node.value)}`);
    return;
  }
  if (node.kind === "assumption") {
    lines.push(`${prefix}${connector}${import_picocolors5.default.yellow("assumed")} ${node.factId} = ${formatValue(node.value)} ${import_picocolors5.default.dim("(default)")}`);
    return;
  }
  const already = node.ruleId && seen.has(node.ruleId);
  const overrideTag = node.resolvedFrom ? import_picocolors5.default.magenta(` \u2937 overrides ${node.resolvedFrom}`) : "";
  lines.push(`${prefix}${connector}${node.ruleId}  ${import_picocolors5.default.green(formatValue(node.value))}${overrideTag}${already ? import_picocolors5.default.dim("  (derived above)") : ""}`);
  if (already)
    return;
  if (node.ruleId)
    seen.add(node.ruleId);
  renderChildrenOf(node, childPrefix, lines, seen);
}

// dist/commands/eval.js
function runEval(flags) {
  const corpus = getCorpus();
  const asOf = flags.asOf ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  let plain = {};
  if (flags.facts) {
    try {
      plain = JSON.parse(readFileSync2(flags.facts, "utf8"));
    } catch (err) {
      return emitError(new Error(`cannot read facts file ${flags.facts}: ${err.message}`), flags.json);
    }
  }
  try {
    Object.assign(plain, factsFromOptions(flags));
    const target = flags.target ?? (plain.federalTaxWithheld !== void 0 ? "us.federal.balance_due" : DEFAULT_TARGET);
    const facts2 = coerceFacts(corpus, plain);
    const { value, proof } = evaluate(corpus, facts2, { asOf, target });
    if (flags.proof) {
      writeFileSync2(flags.proof, JSON.stringify(proof, null, 2) + "\n");
    }
    if (flags.json) {
      print({
        ok: true,
        target,
        asOf,
        value: proof.root.value,
        formatted: formatValue(proof.root.value),
        assumptions: proof.assumptions,
        corpusMerkleRoot: proof.corpus.merkleRoot,
        artifactHash: proof.artifactHash,
        proof
      });
    } else {
      const summary = renderSummary(proof);
      console.log();
      if (summary) {
        console.log(summary);
        console.log();
      }
      if (flags.brief && summary) {
        console.log(import_picocolors6.default.dim(`every number above is a node of a verified derivation \u2014 run without --brief for the full proof tree with citations`));
      } else {
        console.log(renderProof(proof, { allAssumptions: flags.assumptions }));
      }
      if (flags.proof)
        console.log(import_picocolors6.default.dim(`proof written to ${flags.proof}`));
      console.log();
    }
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}

// dist/commands/explain.js
var import_picocolors7 = __toESM(require_picocolors(), 1);
function runExplain(ruleId, flags) {
  const corpus = getCorpus();
  const versions = corpus.byId.get(ruleId);
  if (!versions) {
    const near = [...corpus.byId.keys()].filter((id) => id.includes(ruleId));
    if (flags.json) {
      print({
        ok: false,
        error: {
          code: "UNKNOWN_RULE",
          message: `unknown rule "${ruleId}"`,
          data: { ruleId, suggestions: near.slice(0, 5) },
          hint: "Run `opentax corpus list --json` for every rule id."
        }
      });
      return EXIT.ERROR;
    }
    console.error(import_picocolors7.default.red(`unknown rule "${ruleId}"`));
    if (near.length) {
      console.error(import_picocolors7.default.dim(`did you mean: ${near.slice(0, 5).join(", ")}`));
    }
    return EXIT.ERROR;
  }
  const shown = flags.asOf ? versions.filter((r) => r.effectiveFrom <= flags.asOf && (r.effectiveTo === void 0 || flags.asOf < r.effectiveTo)) : versions;
  if (flags.json) {
    print({
      ok: true,
      versions: shown.map((rule34) => ({
        ...rule34,
        hash: corpus.ruleHashes.get(`${rule34.id}@${rule34.version}`),
        dependencies: dependencies(rule34)
      }))
    });
    return EXIT.OK;
  }
  for (const rule34 of shown) {
    console.log();
    console.log(`${import_picocolors7.default.bold(rule34.id)} ${import_picocolors7.default.dim(`v${rule34.version}`)}`);
    console.log(`  ${rule34.title}`);
    console.log(`  ${import_picocolors7.default.dim("citation")}   ${rule34.citation.source} ${rule34.citation.section}`);
    if (rule34.citation.url)
      console.log(`  ${import_picocolors7.default.dim("url")}        ${rule34.citation.url}`);
    if (rule34.citation.excerpt) {
      console.log(`  ${import_picocolors7.default.dim("excerpt")}    ${import_picocolors7.default.italic(`"${rule34.citation.excerpt}"`)}`);
    }
    console.log(`  ${import_picocolors7.default.dim("effective")}  [${rule34.effectiveFrom}, ${rule34.effectiveTo ?? "open"})`);
    console.log(`  ${import_picocolors7.default.dim("hash")}       ${corpus.ruleHashes.get(`${rule34.id}@${rule34.version}`)}`);
    if (rule34.overrides) {
      console.log(`  ${import_picocolors7.default.dim("overrides")}  ${rule34.overrides.ruleId} ${import_picocolors7.default.dim(`(priority ${rule34.overrides.priority})`)}`);
    }
    if (rule34.parameters) {
      console.log(`  ${import_picocolors7.default.dim("parameters")}`);
      for (const [name, p] of Object.entries(rule34.parameters)) {
        const shownValue = p.type === "money" ? formatMoney(String(p.value)) : String(p.value);
        console.log(`    ${name} = ${shownValue}`);
      }
    }
    const { ruleRefs, factRefs } = dependencies(rule34);
    if (ruleRefs.length) {
      console.log(`  ${import_picocolors7.default.dim("depends on")} ${ruleRefs.join(", ")}`);
    }
    if (factRefs.length) {
      console.log(`  ${import_picocolors7.default.dim("facts used")} ${factRefs.join(", ")}`);
    }
  }
  console.log();
  return EXIT.OK;
}
function dependencies(rule34) {
  const ruleRefs = /* @__PURE__ */ new Set();
  const factRefs = /* @__PURE__ */ new Set();
  const roots = [rule34.formula];
  if (rule34.applicability)
    roots.push(rule34.applicability);
  for (const root of roots) {
    walkExpr(root, (e) => {
      if (e.kind === "rule")
        ruleRefs.add(e.ruleId);
      if (e.kind === "fact")
        factRefs.add(e.factId);
    });
  }
  return { ruleRefs: [...ruleRefs].sort(), factRefs: [...factRefs].sort() };
}

// dist/commands/facts.js
var import_picocolors8 = __toESM(require_picocolors(), 1);
function runFacts(flags = {}) {
  const corpus = getCorpus();
  if (flags.json) {
    print({
      ok: true,
      moneyFormat: 'dollars: 50000, "$50,000", or "1234.56" (strings for cent precision)',
      facts: corpus.facts.map((f) => ({
        id: f.id,
        type: f.type,
        ...f.enumValues ? { enumValues: f.enumValues } : {},
        required: f.default === void 0,
        ...f.default !== void 0 ? { default: f.default.value, defaultRationale: f.default.rationale } : {},
        description: f.description
      }))
    });
    return EXIT.OK;
  }
  console.log();
  console.log(import_picocolors8.default.bold("Facts the corpus understands"));
  console.log(import_picocolors8.default.dim('Money is written in dollars: 50000, "$50,000", or "1234.56".\n'));
  for (const f of corpus.facts) {
    const kind = f.type === "enum" && f.enumValues ? `enum: ${f.enumValues.join("|")}` : f.type === "money" ? "dollars" : f.type;
    const dflt = f.default !== void 0 ? import_picocolors8.default.dim(` (default: ${String(f.default.value)})`) : import_picocolors8.default.yellow(" (required)");
    console.log(`  ${import_picocolors8.default.bold(f.id)} ${import_picocolors8.default.dim(`[${kind}]`)}${dflt}`);
    console.log(`    ${import_picocolors8.default.dim(f.description)}`);
  }
  console.log();
  console.log(import_picocolors8.default.dim("Example: opentax eval --status mfj --wages 120000 --kids 2"));
  console.log();
  return EXIT.OK;
}

// dist/commands/lookup.js
var import_picocolors9 = __toESM(require_picocolors(), 1);

// ../solve/dist/sweep.js
function evaluateAt(corpus, baseFacts, options, atCents) {
  const facts2 = {
    ...baseFacts,
    [options.vary]: { type: "money", value: atCents.toString() }
  };
  const { value } = evaluate(corpus, facts2, {
    asOf: options.asOf,
    target: options.target
  });
  if (value.type !== "money") {
    throw new TypeError(`solve requires a money-valued target, got ${value.type} from ${options.target}`);
  }
  return value.cents;
}
function sweep(corpus, baseFacts, options) {
  if (options.stepCents <= 0n)
    throw new RangeError("stepCents must be positive");
  if (options.toCents < options.fromCents) {
    throw new RangeError("toCents must be >= fromCents");
  }
  const points = [];
  for (let x = options.fromCents; x <= options.toCents; x += options.stepCents) {
    points.push({
      inputCents: x,
      valueCents: evaluateAt(corpus, baseFacts, options, x)
    });
  }
  return {
    points,
    corpusMerkleRoot: corpus.merkleRoot,
    target: options.target,
    asOf: options.asOf,
    vary: options.vary
  };
}

// ../solve/dist/marginal.js
function marginal(corpus, baseFacts, options) {
  const delta = options.deltaCents ?? 10000n;
  if (delta <= 0n)
    throw new RangeError("deltaCents must be positive");
  const before = evaluateAt(corpus, baseFacts, options, options.atCents);
  const after = evaluateAt(corpus, baseFacts, options, options.atCents + delta);
  const marginalCents = after - before;
  const num = marginalCents * 10000n * 2n + delta;
  const rateBps = num / (delta * 2n);
  return {
    atCents: options.atCents,
    deltaCents: delta,
    valueAtCents: before,
    valueAfterCents: after,
    marginalCents,
    rateBps,
    corpusMerkleRoot: corpus.merkleRoot
  };
}

// ../solve/dist/cliffs.js
function findCliffs(corpus, baseFacts, options) {
  const step = options.stepCents ?? 100000n;
  if (step <= 0n)
    throw new RangeError("stepCents must be positive");
  const at3 = (x) => evaluateAt(corpus, baseFacts, options, x);
  const cliffs = [];
  let prevX = options.fromCents;
  let prevV = at3(prevX);
  for (let x = options.fromCents + step; x <= options.toCents; x += step) {
    const v = at3(x);
    let dv = v - prevV;
    if ((dv < 0n ? -dv : dv) > x - prevX) {
      collectCliffs(at3, prevX, prevV, x, v, cliffs);
    }
    prevX = x;
    prevV = v;
  }
  cliffs.sort((a, b) => a.atCents < b.atCents ? -1 : a.atCents > b.atCents ? 1 : 0);
  return {
    cliffs,
    corpusMerkleRoot: corpus.merkleRoot,
    scanned: {
      fromCents: options.fromCents,
      toCents: options.toCents,
      stepCents: step
    }
  };
}
function collectCliffs(at3, lo, loV, hi, hiV, out) {
  if (hi - lo <= 1n) {
    out.push({ atCents: lo, jumpCents: hiV - loV });
    return;
  }
  const mid = (lo + hi) / 2n;
  const midV = at3(mid);
  const leftJump = midV - loV;
  const rightJump = hiV - midV;
  if ((leftJump < 0n ? -leftJump : leftJump) > mid - lo) {
    collectCliffs(at3, lo, loV, mid, midV, out);
  }
  if ((rightJump < 0n ? -rightJump : rightJump) > hi - mid) {
    collectCliffs(at3, mid, midV, hi, hiV, out);
  }
}

// ../solve/dist/invert.js
function invert(corpus, baseFacts, options) {
  const at3 = (x) => evaluateAt(corpus, baseFacts, options, x);
  const { loCents, hiCents, goalCents } = options;
  if (hiCents <= loCents) {
    return { ok: false, reason: "goal-out-of-range", message: "empty range" };
  }
  const n = BigInt(Math.max(2, options.samples ?? 8));
  let prev = at3(loCents);
  for (let i = 1n; i <= n; i++) {
    const x = loCents + (hiCents - loCents) * i / n;
    const v = at3(x);
    if (v < prev) {
      return {
        ok: false,
        reason: "not-monotone",
        message: `target decreases between samples near input ${x} \u2014 bisection would be unsound here (try a narrower range)`
      };
    }
    prev = v;
  }
  const loV = at3(loCents);
  const hiV = at3(hiCents);
  if (loV >= goalCents) {
    return { ok: true, inputCents: loCents, valueCents: loV, corpusMerkleRoot: corpus.merkleRoot };
  }
  if (hiV < goalCents) {
    return {
      ok: false,
      reason: "goal-out-of-range",
      message: `target only reaches ${hiV} at the top of the range (goal ${goalCents})`
    };
  }
  let lo = loCents;
  let hi = hiCents;
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (at3(mid) >= goalCents)
      hi = mid;
    else
      lo = mid;
  }
  return {
    ok: true,
    inputCents: hi,
    valueCents: at3(hi),
    corpusMerkleRoot: corpus.merkleRoot
  };
}

// ../solve/dist/compare.js
function compareAcross(corpus, baseFacts, options) {
  const spec = corpus.factById.get(options.vary);
  if (!spec || spec.type !== "enum") {
    throw new TypeError(`compare requires an enum fact, got "${options.vary}"`);
  }
  const values = options.values ?? spec.enumValues ?? [];
  const scenarios = values.map((value) => {
    const facts2 = {
      ...baseFacts,
      [options.vary]: { type: "enum", value }
    };
    try {
      const { value: result } = evaluate(corpus, facts2, {
        asOf: options.asOf,
        target: options.target
      });
      if (result.type !== "money") {
        throw new TypeError(`compare requires a money target, got ${result.type}`);
      }
      return { value, ok: true, valueCents: result.cents };
    } catch (err) {
      if (err instanceof OpenTaxError) {
        return { value, ok: false, errorCode: err.code, errorMessage: err.message };
      }
      throw err;
    }
  });
  return { corpusMerkleRoot: corpus.merkleRoot, scenarios };
}

// ../solve/dist/lookup.js
var tokenize = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((t) => t.length > 2);
function extractByStatus(rule34) {
  const out = {};
  walkExpr(rule34.formula, (e) => {
    if (e.kind === "match" && e.on.kind === "fact" && e.on.factId === "filingStatus") {
      for (const c12 of e.cases) {
        if (c12.value.kind === "money")
          out[c12.when] = c12.value.cents;
      }
    }
  });
  return out;
}
var JURISDICTION_NAMES = {
  "us.il": "illinois il il-1040",
  "us.ca": "california ca ftb form 540",
  "us.ny": "new york ny nyc it-201",
  "us.va": "virginia va form 760"
};
function lookupParameters(corpus, query, asOf) {
  const tokens = tokenize(query);
  if (tokens.length === 0)
    return [];
  const hits = [];
  for (const rule34 of corpus.rules) {
    if (asOf && !(rule34.effectiveFrom <= asOf && (rule34.effectiveTo === void 0 || asOf < rule34.effectiveTo))) {
      continue;
    }
    const paramWords = Object.keys(rule34.parameters ?? {}).map((n) => n.replace(/([A-Z])/g, " $1").toLowerCase()).join(" ");
    const haystackStrong = `${rule34.id} ${rule34.title} ${paramWords} ${JURISDICTION_NAMES[rule34.jurisdiction] ?? ""}`.toLowerCase();
    const haystackWeak = `${rule34.citation.source} ${rule34.citation.section} ${rule34.citation.excerpt}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (haystackStrong.includes(t))
        score += 2;
      else if (haystackWeak.includes(t))
        score += 1;
    }
    if (score === 0)
      continue;
    const parameters = {};
    for (const [name, p] of Object.entries(rule34.parameters ?? {})) {
      if (p.type === "money")
        parameters[name] = String(p.value);
    }
    const byFilingStatus = extractByStatus(rule34);
    if (Object.keys(parameters).length === 0 && Object.keys(byFilingStatus).length === 0) {
      score -= 1;
      if (score <= 0)
        continue;
    }
    hits.push({
      ruleId: rule34.id,
      version: rule34.version,
      title: rule34.title,
      citation: rule34.citation,
      effectiveFrom: rule34.effectiveFrom,
      effectiveTo: rule34.effectiveTo,
      parameters,
      byFilingStatus,
      score
    });
  }
  hits.sort((a, b) => b.score - a.score || a.ruleId.localeCompare(b.ruleId));
  return hits.slice(0, 5);
}
var SNIPPET_LEN = 280;
function makeSnippet(excerpt, tokens) {
  if (excerpt.length <= SNIPPET_LEN)
    return excerpt;
  const lower = excerpt.toLowerCase();
  let at3 = -1;
  for (const t of tokens) {
    const i = lower.indexOf(t);
    if (i !== -1 && (at3 === -1 || i < at3))
      at3 = i;
  }
  const start = Math.max(0, Math.min(at3 === -1 ? 0 : at3 - 60, excerpt.length - SNIPPET_LEN));
  const cut = excerpt.slice(start, start + SNIPPET_LEN);
  return `${start > 0 ? "\u2026" : ""}${cut}${start + SNIPPET_LEN < excerpt.length ? "\u2026" : ""}`;
}
function searchRules(corpus, query, asOf, limit = 8) {
  const allTokens = tokenize(query);
  if (allTokens.length === 0)
    return [];
  const haystacks = corpus.rules.map((rule34) => {
    const paramWords = Object.keys(rule34.parameters ?? {}).map((n) => n.replace(/([A-Z])/g, " $1").toLowerCase()).join(" ");
    return {
      rule: rule34,
      // "_" is a regex word character — split snake_case so \b-anchored
      // tokens ("tax") still reach id segments ("kiddie_tax").
      id: rule34.id.toLowerCase().replace(/[._]/g, " "),
      title: rule34.title.toLowerCase(),
      meta: `${paramWords} ${JURISDICTION_NAMES[rule34.jurisdiction] ?? ""}`.toLowerCase(),
      weak: `${rule34.citation.source} ${rule34.citation.section} ${rule34.citation.excerpt ?? ""}`.toLowerCase()
    };
  });
  const matchers = new Map(allTokens.map((t) => [t, new RegExp(`\\b${t}`)]));
  const has = (hay, t) => matchers.get(t).test(hay);
  const df = (t) => haystacks.filter((h) => has(h.id, t) || has(h.title, t) || has(h.meta, t) || has(h.weak, t)).length;
  const rare = allTokens.filter((t) => df(t) <= haystacks.length * 0.35);
  const tokens = rare.length > 0 ? rare : allTokens;
  const boost = new Map(tokens.map((t) => [t, df(t) <= haystacks.length * 0.05 ? 2 : 1]));
  const minScore = tokens.length >= 2 ? 2 : 1;
  const hits = [];
  for (const { rule: rule34, id, title, meta, weak } of haystacks) {
    if (asOf && !(rule34.effectiveFrom <= asOf && (rule34.effectiveTo === void 0 || asOf < rule34.effectiveTo))) {
      continue;
    }
    let raw = 0;
    let score = 0;
    let matched = 0;
    let sawStrong = false;
    for (const t of tokens) {
      let s = 0;
      if (has(id, t))
        s += 2;
      if (has(title, t))
        s += 2;
      if (has(meta, t))
        s += 1;
      if (s > 0)
        sawStrong = true;
      else if (has(weak, t))
        s = 1;
      if (s > 0)
        matched += 1;
      raw += s;
      score += s * (boost.get(t) ?? 1);
    }
    if (raw < minScore || matched < Math.ceil(tokens.length / 2))
      continue;
    if (tokens.length >= 2 && !sawStrong)
      continue;
    hits.push({
      ruleId: rule34.id,
      version: rule34.version,
      title: rule34.title,
      jurisdiction: rule34.jurisdiction,
      citation: rule34.citation,
      effectiveFrom: rule34.effectiveFrom,
      effectiveTo: rule34.effectiveTo,
      snippet: makeSnippet(rule34.citation.excerpt ?? "", tokens),
      hasParameters: Object.keys(rule34.parameters ?? {}).length > 0,
      score
    });
  }
  hits.sort((a, b) => b.score - a.score || a.ruleId.localeCompare(b.ruleId));
  return hits.slice(0, Math.max(1, Math.min(limit, 20)));
}
function factCheck(corpus, query, claimedCents, asOf, filingStatus) {
  const hits = lookupParameters(corpus, query, asOf);
  if (hits.length === 0) {
    return {
      verdict: "unknown",
      message: `no corpus rule matches "${query}" \u2014 the claim cannot be checked against this corpus`,
      alternatives: []
    };
  }
  const claimed = claimedCents.toString();
  const candidatesOf = (hit) => {
    const out = [];
    if (filingStatus && hit.byFilingStatus[filingStatus] !== void 0) {
      out.push([`byFilingStatus.${filingStatus}`, hit.byFilingStatus[filingStatus]]);
    } else {
      out.push(...Object.entries(hit.byFilingStatus).map(([k, v]) => [`byFilingStatus.${k}`, v]));
    }
    out.push(...Object.entries(hit.parameters));
    return out;
  };
  for (const hit of hits) {
    const exact = candidatesOf(hit).find(([, v]) => v === claimed);
    if (exact) {
      return {
        verdict: "verified",
        matchedRuleId: hit.ruleId,
        matchedField: exact[0],
        actualCents: exact[1],
        claimedCents: claimed,
        citation: hit.citation,
        alternatives: hits.filter((h) => h !== hit)
      };
    }
  }
  const best = hits[0];
  const bestCandidates = candidatesOf(best);
  if (bestCandidates.length === 0) {
    return {
      verdict: "unknown",
      message: `best match "${best.ruleId}" carries no dollar parameters to compare`,
      alternatives: hits
    };
  }
  const [field, actual] = bestCandidates[0];
  return {
    verdict: "refuted",
    matchedRuleId: best.ruleId,
    matchedField: field,
    actualCents: actual,
    claimedCents: claimed,
    citation: best.citation,
    alternatives: hits.slice(1)
  };
}

// dist/commands/lookup.js
function runLookup(queryWords, flags) {
  const corpus = getCorpus();
  const query = queryWords.join(" ");
  const asOf = flags.asOf ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (flags.expect !== void 0) {
    const claimed = parseDollars(flags.expect);
    const result = factCheck(corpus, query, claimed, asOf, flags.filingStatus);
    if (result.verdict === "unknown") {
      if (flags.json) {
        print({ ok: true, query, asOf, claimed: claimed.toString(), verdict: "unknown", message: result.message });
        return EXIT.NOT_COVERED;
      }
      console.log();
      console.log(`${import_picocolors9.default.yellow("unknown")} \u2014 ${result.message}`);
      console.log();
      return EXIT.NOT_COVERED;
    }
    if (flags.json) {
      print({
        ok: true,
        query,
        asOf,
        claimed: claimed.toString(),
        verdict: result.verdict,
        rule: result.matchedRuleId,
        field: result.matchedField,
        actual: result.actualCents,
        citation: result.citation,
        corpusMerkleRoot: corpus.merkleRoot
      });
      return result.verdict === "verified" ? EXIT.OK : EXIT.ERROR;
    }
    console.log();
    if (result.verdict === "verified") {
      console.log(`${import_picocolors9.default.green("\u2713 VERIFIED")} \u2014 ${formatMoney(result.actualCents)} is ${import_picocolors9.default.bold(result.matchedField)} of ${result.matchedRuleId}`);
      console.log(import_picocolors9.default.dim(`  ${result.citation.source} ${result.citation.section ?? ""}`));
      console.log();
      return EXIT.OK;
    }
    console.log(`${import_picocolors9.default.red("\u2717 REFUTED")} \u2014 claimed ${formatMoney(claimed.toString())}, but ${result.matchedRuleId}.${result.matchedField} is ${import_picocolors9.default.bold(formatMoney(result.actualCents))}`);
    console.log(import_picocolors9.default.dim(`  ${result.citation.source} ${result.citation.section ?? ""}`));
    console.log();
    return EXIT.ERROR;
  }
  const hits = lookupParameters(corpus, query, asOf);
  if (flags.json) {
    print({
      ok: true,
      query,
      asOf,
      corpusMerkleRoot: corpus.merkleRoot,
      hits: hits.map((h) => ({
        ruleId: h.ruleId,
        title: h.title,
        citation: h.citation,
        effective: `[${h.effectiveFrom}, ${h.effectiveTo ?? "open"})`,
        parameters: h.parameters,
        byFilingStatus: h.byFilingStatus
      }))
    });
    return EXIT.OK;
  }
  console.log();
  if (hits.length === 0) {
    console.log(`${import_picocolors9.default.yellow("no matches")} for "${query}" \u2014 try \`opentax corpus list\` for rule titles`);
    console.log();
    return EXIT.ERROR;
  }
  console.log(import_picocolors9.default.bold(`"${query}" \u2014 as of ${asOf}:`));
  for (const h of hits) {
    console.log();
    console.log(`  ${import_picocolors9.default.bold(h.title)}`);
    console.log(import_picocolors9.default.dim(`  ${h.citation.source} \xB7 [${h.effectiveFrom}, ${h.effectiveTo ?? "open"}) \xB7 ${h.ruleId}`));
    for (const [status, cents2] of Object.entries(h.byFilingStatus)) {
      console.log(`    ${status.padEnd(8)} ${formatMoney(cents2)}`);
    }
    for (const [name, cents2] of Object.entries(h.parameters)) {
      console.log(`    ${name.padEnd(24)} ${formatMoney(cents2)}`);
    }
  }
  console.log();
  return EXIT.OK;
}

// dist/commands/search.js
var import_picocolors10 = __toESM(require_picocolors(), 1);
function runSearch(queryWords, flags) {
  const corpus = getCorpus();
  const query = queryWords.join(" ");
  const asOf = flags.asOf ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const limit = flags.limit ? Number(flags.limit) : 8;
  const hits = searchRules(corpus, query, asOf, limit);
  if (flags.json) {
    print({
      ok: true,
      query,
      asOf,
      covered: hits.length > 0,
      corpusMerkleRoot: corpus.merkleRoot,
      hits: hits.map((h) => ({
        ruleId: h.ruleId,
        title: h.title,
        jurisdiction: h.jurisdiction,
        citation: `${h.citation.source} ${h.citation.section ?? ""}`.trim(),
        effective: `[${h.effectiveFrom}, ${h.effectiveTo ?? "open"})`,
        excerpt: h.snippet,
        hasDollarParameters: h.hasParameters
      }))
    });
    return EXIT.OK;
  }
  console.log();
  if (hits.length === 0) {
    console.log(`${import_picocolors10.default.yellow("not covered")} \u2014 no corpus rule matches "${query}" (the engine would refuse rather than guess here)`);
    console.log();
    return EXIT.NOT_COVERED;
  }
  console.log(import_picocolors10.default.bold(`"${query}" \u2014 ${hits.length} rule${hits.length === 1 ? "" : "s"}, as of ${asOf}:`));
  for (const h of hits) {
    console.log();
    console.log(`  ${import_picocolors10.default.bold(h.title)}`);
    console.log(import_picocolors10.default.dim(`  ${h.citation.source} \xB7 [${h.effectiveFrom}, ${h.effectiveTo ?? "open"}) \xB7 ${h.ruleId}`));
    console.log(`  ${import_picocolors10.default.dim("\u201C")}${h.snippet}${import_picocolors10.default.dim("\u201D")}`);
  }
  console.log(import_picocolors10.default.dim(`
next: \`opentax explain <ruleId>\` for a formula \xB7 \`opentax lookup ${query}\` for dollar amounts
`));
  return EXIT.OK;
}

// dist/commands/solve.js
var import_picocolors11 = __toESM(require_picocolors(), 1);
import { readFileSync as readFileSync3 } from "node:fs";
function setup(flags) {
  const corpus = getCorpus();
  let plain = {};
  if (flags.facts)
    plain = JSON.parse(readFileSync3(flags.facts, "utf8"));
  Object.assign(plain, factsFromOptions(flags));
  const base = coerceFacts(corpus, plain);
  return {
    corpus,
    base,
    vary: flags.vary ?? "wages",
    asOf: flags.asOf ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
    target: flags.target ?? DEFAULT_TARGET
  };
}
var cents = (dollars) => parseDollars(dollars);
function runSweep(flags) {
  try {
    const { corpus, base, vary, asOf, target } = setup(flags);
    const result = sweep(corpus, base, {
      vary,
      fromCents: cents(flags.from),
      toCents: cents(flags.to),
      stepCents: cents(flags.step ?? "1000"),
      asOf,
      target
    });
    if (flags.json) {
      print({
        ok: true,
        vary,
        target,
        asOf,
        corpusMerkleRoot: result.corpusMerkleRoot,
        points: result.points.map((p) => ({
          input: p.inputCents.toString(),
          value: p.valueCents.toString()
        }))
      });
      return EXIT.OK;
    }
    if (flags.csv) {
      console.log(`${vary}_cents,${target.replaceAll(".", "_")}_cents`);
      for (const p of result.points) {
        console.log(`${p.inputCents},${p.valueCents}`);
      }
      return EXIT.OK;
    }
    console.log();
    console.log(import_picocolors11.default.bold(`${target} as ${vary} varies (as of ${asOf})`));
    for (const p of result.points) {
      console.log(`  ${formatMoney(p.inputCents).padStart(14)}  \u2192  ${formatMoney(p.valueCents)}`);
    }
    console.log(import_picocolors11.default.dim(`
${result.points.length} exact evaluations \xB7 corpus ${result.corpusMerkleRoot.slice(0, 23)}\u2026
`));
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}
function runMarginal(flags) {
  try {
    const { corpus, base, vary, asOf, target } = setup(flags);
    const m = marginal(corpus, base, {
      vary,
      atCents: cents(flags.at),
      deltaCents: flags.delta ? cents(flags.delta) : void 0,
      asOf,
      target
    });
    if (flags.json) {
      print({
        ok: true,
        vary,
        target,
        asOf,
        at: m.atCents.toString(),
        delta: m.deltaCents.toString(),
        valueAt: m.valueAtCents.toString(),
        valueAfter: m.valueAfterCents.toString(),
        marginal: m.marginalCents.toString(),
        rateBps: m.rateBps.toString(),
        corpusMerkleRoot: m.corpusMerkleRoot
      });
      return EXIT.OK;
    }
    const pct = (Number(m.rateBps) / 100).toFixed(2);
    console.log();
    console.log(`${import_picocolors11.default.bold("marginal rate")} at ${vary} = ${formatMoney(m.atCents)}: ${import_picocolors11.default.bold(import_picocolors11.default.green(`${pct}%`))}`);
    console.log(import_picocolors11.default.dim(`  next ${formatMoney(m.deltaCents)} of ${vary} \u2192 ${formatMoney(m.marginalCents)} more ${m.marginalCents < 0n ? "refund" : "tax"} (${formatMoney(m.valueAtCents)} \u2192 ${formatMoney(m.valueAfterCents)})`));
    console.log();
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}
function runCliffs(flags) {
  try {
    const { corpus, base, vary, asOf, target } = setup(flags);
    const result = findCliffs(corpus, base, {
      vary,
      fromCents: cents(flags.from),
      toCents: cents(flags.to),
      stepCents: flags.step ? cents(flags.step) : void 0,
      asOf,
      target
    });
    if (flags.json) {
      print({
        ok: true,
        vary,
        target,
        asOf,
        corpusMerkleRoot: result.corpusMerkleRoot,
        cliffs: result.cliffs.map((c12) => ({
          at: c12.atCents.toString(),
          jump: c12.jumpCents.toString()
        }))
      });
      return EXIT.OK;
    }
    console.log();
    if (result.cliffs.length === 0) {
      console.log(`${import_picocolors11.default.green("no cliffs")} in ${vary} \u2208 [${formatMoney(result.scanned.fromCents)}, ${formatMoney(result.scanned.toCents)}] \u2014 every marginal rate \u2264 100%`);
    } else {
      console.log(import_picocolors11.default.bold(`${result.cliffs.length} cliff(s) found:`));
      for (const c12 of result.cliffs) {
        console.log(`  ${import_picocolors11.default.red("\u25AE")} at ${import_picocolors11.default.bold(formatMoney(c12.atCents))}: one more cent of ${vary} costs ${import_picocolors11.default.red(formatMoney(c12.jumpCents))}`);
      }
    }
    console.log(import_picocolors11.default.dim(`
every probe is a real corpus evaluation \xB7 ${result.corpusMerkleRoot.slice(0, 23)}\u2026
`));
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}
function runInvert(flags) {
  try {
    const { corpus, base, vary, asOf, target } = setup(flags);
    const result = invert(corpus, base, {
      vary,
      goalCents: cents(flags.goal),
      loCents: cents(flags.lo),
      hiCents: cents(flags.hi),
      asOf,
      target
    });
    if (flags.json) {
      print(result.ok ? {
        ok: true,
        vary,
        target,
        asOf,
        input: result.inputCents.toString(),
        value: result.valueCents.toString(),
        corpusMerkleRoot: result.corpusMerkleRoot
      } : { ok: false, reason: result.reason, message: result.message });
      return result.ok ? EXIT.OK : EXIT.NOT_COVERED;
    }
    console.log();
    if (!result.ok) {
      console.log(`${import_picocolors11.default.yellow(result.reason)} \u2014 ${result.message}`);
      console.log();
      return EXIT.NOT_COVERED;
    }
    console.log(`${import_picocolors11.default.bold(formatMoney(result.inputCents))} is the smallest ${import_picocolors11.default.bold(flags.vary)} where ${target} first reaches ${formatMoney(cents(flags.goal))}`);
    console.log(import_picocolors11.default.dim(`  exact value there: ${formatMoney(result.valueCents)} \xB7 corpus ${result.corpusMerkleRoot.slice(0, 23)}\u2026`));
    console.log();
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}
function runCompare(flags) {
  try {
    const { corpus, base, asOf, target } = setup(flags);
    const vary = flags.vary ?? "filingStatus";
    let mfsAssumed = false;
    if (vary === "filingStatus" && base.spouseItemizes === void 0) {
      base.spouseItemizes = { type: "bool", value: false };
      mfsAssumed = true;
    }
    const result = compareAcross(corpus, base, { vary, asOf, target });
    if (flags.json) {
      print({
        ok: true,
        vary,
        target,
        asOf,
        corpusMerkleRoot: result.corpusMerkleRoot,
        scenarios: result.scenarios.map((s) => ({
          value: s.value,
          ok: s.ok,
          ...s.ok ? { result: s.valueCents.toString() } : { errorCode: s.errorCode, errorMessage: s.errorMessage }
        }))
      });
      return EXIT.OK;
    }
    console.log();
    console.log(import_picocolors11.default.bold(`${target} by ${vary} (as of ${asOf})`));
    const best = result.scenarios.filter((s) => s.ok).reduce((min, s) => min === null || s.valueCents < min ? s.valueCents : min, null);
    for (const s of result.scenarios) {
      if (s.ok) {
        const mark = s.valueCents === best ? import_picocolors11.default.green(" \u2190 lowest") : "";
        console.log(`  ${s.value.padEnd(8)} ${formatMoney(s.valueCents)}${mark}`);
      } else {
        console.log(`  ${s.value.padEnd(8)} ${import_picocolors11.default.dim(`${s.errorCode}: ${s.errorMessage?.slice(0, 60)}`)}`);
      }
    }
    console.log();
    if (mfsAssumed) {
      console.log(import_picocolors11.default.dim("  (mfs column assumes the spouse does not itemize \u2014 pass --spouse-itemizes if they do)"));
    }
    return EXIT.OK;
  } catch (err) {
    return emitError(err, flags.json);
  }
}

// dist/commands/signup.js
var import_picocolors12 = __toESM(require_picocolors(), 1);
async function runSignup(email, flags) {
  try {
    const res = await fetch("https://opentax.invaro.ai/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "cli" })
    });
    const body = await res.json();
    if (flags.json) {
      print({ ok: Boolean(body.ok), ...body.error ? { error: body.error } : {} });
      return body.ok ? EXIT.OK : EXIT.ERROR;
    }
    if (body.ok) {
      console.log(import_picocolors12.default.bold("Check your inbox \u2014 one click on the confirmation link and you're in."));
      return EXIT.OK;
    }
    console.error(import_picocolors12.default.red(`signup failed: ${body.error ?? "unknown error"}`));
    return EXIT.ERROR;
  } catch {
    if (flags.json)
      print({ ok: false, error: "network" });
    else
      console.error(import_picocolors12.default.red("could not reach opentax.invaro.ai \u2014 check your connection"));
    return EXIT.ERROR;
  }
}

// dist/commands/verify.js
var import_picocolors13 = __toESM(require_picocolors(), 1);
import { readFileSync as readFileSync4 } from "node:fs";
function runVerify(proofPath, flags) {
  let artifact;
  try {
    artifact = JSON.parse(readFileSync4(proofPath, "utf8"));
  } catch (err) {
    return emitError(new Error(`cannot read proof ${proofPath}: ${err.message}`), flags.json);
  }
  let result;
  try {
    result = verifyProof(artifact, getCorpus());
  } catch (err) {
    return emitError(err, flags.json);
  }
  if (flags.json) {
    if (result.ok) {
      print({
        ok: true,
        verified: true,
        target: result.target,
        value: artifact.root.value,
        formatted: formatValue(artifact.root.value),
        asOf: artifact.asOf,
        corpusMerkleRoot: result.corpusMerkleRoot,
        artifactHash: artifact.artifactHash
      });
      return EXIT.OK;
    }
    print({
      ok: false,
      verified: false,
      error: {
        code: `VERIFY_${result.reason.toUpperCase().replaceAll("-", "_")}`,
        message: result.message,
        data: {
          reason: result.reason,
          ...result.path ? { path: result.path } : {},
          ...result.expected ? { expected: result.expected } : {},
          ...result.actual ? { actual: result.actual } : {}
        },
        hint: result.reason === "corpus-mismatch" ? "The proof was made against a different corpus version. Re-evaluate with the installed corpus, or install the corpus version it names." : "This proof does not check out. Do not trust its answer; re-run `opentax eval` to derive a fresh one."
      }
    });
    return EXIT.ERROR;
  }
  if (result.ok) {
    console.log();
    console.log(`${import_picocolors13.default.green("\u2713 VERIFIED")}  ${import_picocolors13.default.bold(artifact.target)}`);
    console.log(`  value      ${import_picocolors13.default.green(formatValue(artifact.root.value))} (as of ${artifact.asOf})`);
    console.log(`  corpus     ${result.corpusMerkleRoot}`);
    console.log(`  artifact   ${artifact.artifactHash}`);
    console.log(import_picocolors13.default.dim("  independently re-derived from the corpus; every node matches the recorded derivation"));
    console.log();
    return EXIT.OK;
  }
  console.error();
  console.error(`${import_picocolors13.default.red("\u2717 VERIFICATION FAILED")}  (${result.reason})`);
  console.error(`  ${result.message}`);
  if (result.path)
    console.error(`  divergence at: ${import_picocolors13.default.bold(result.path)}`);
  if (result.expected)
    console.error(`  expected: ${result.expected}`);
  if (result.actual)
    console.error(`  actual:   ${result.actual}`);
  console.error();
  return EXIT.ERROR;
}

// dist/index.js
var COMMON_KEYS = /* @__PURE__ */ new Set([
  "status",
  "wages",
  "kids",
  "age65",
  "interest",
  "gains",
  "seProfit",
  "salt",
  "mortgageInterest",
  "charity",
  "medical",
  "tips",
  "overtime",
  "socialSecurity",
  "pensions",
  "withheld"
]);
function registerFactFlags(cmd) {
  for (const f of FACT_FLAGS) {
    const opt = new Option(f.option, f.help);
    if (!COMMON_KEYS.has(f.key))
      opt.hideHelp();
    cmd.addOption(opt);
  }
  cmd.addHelpText("after", `
These are the everyday flags; ${FACT_FLAGS.length - COMMON_KEYS.size}+ more cover business owners, corporations, investors, education, and retirement \u2014 run \`opentax flags\` for the grouped catalog, or \`opentax facts\` for every input with its default.`);
}
var program2 = new Command();
program2.name("opentax").description(`Verifiable US tax engine: every answer ships with a machine-checkable derivation citing its statutory sources.

Every command accepts --json (single JSON object on stdout, ok: true|false).
Exit codes: 0 ok \xB7 2 needs more facts (retry with them) \xB7 3 not covered by the corpus (don't retry) \xB7 1 other error.`).version("0.1.0");
var evalCmd = program2.command("eval").description("compute a tax answer and print its proof tree").option("--facts <file>", "JSON facts file (inline flags below override it)");
registerFactFlags(evalCmd);
evalCmd.option("--as-of <date>", "evaluate rules as of this ISO date (default: today)").option("--target <ruleId>", "rule to derive (default: income tax after credits)").option("--proof <file>", "write the proof artifact JSON to this file").option("--brief", "plain-English summary only (skip the proof tree)").option("--assumptions", "list every default the engine relied on (folded by default)").option("--json", "print the proof artifact JSON instead of the tree").action((flags) => {
  process.exitCode = runEval(flags);
});
var checkCmd = program2.command("check").description("verify a claimed tax amount (e.g. an AI agent's answer) against the law \u2014 exit 0 verified, 1 refuted").option("--facts <file>", "JSON facts file (inline flags below override it)");
registerFactFlags(checkCmd);
checkCmd.requiredOption("--expect <dollars>", "the claimed amount to verify (negative = refund)").option("--tolerance <dollars>", "allowed absolute difference", "1").option("--as-of <date>", "evaluate rules as of this ISO date (default: today)").option("--target <ruleId>", "rule to check (default: net tax; balance due if --withheld)").option("--proof <file>", "write the proof artifact JSON to this file").option("--json", "machine-readable verdict").action((flags) => {
  process.exitCode = runCheck(flags);
});
program2.command("facts").description("list every input fact the corpus understands").option("--json", "machine-readable output").action((flags) => {
  process.exitCode = runFacts({ json: flags.json });
});
program2.command("flags").description("the full grouped catalog of situation flags for eval/check/sweep/\u2026").action(() => {
  const order = [
    "Filing & family:",
    "Income:",
    "Deductions & savings:",
    "Education credits:",
    "Business owner:",
    "Investor (AMT / QSBS):",
    "Corporate & entity (Form 1120):",
    "Payments & estimated tax:",
    "Expert:"
  ];
  console.log();
  for (const group of order) {
    const flags = FACT_FLAGS.filter((f) => f.group === group);
    if (!flags.length)
      continue;
    console.log(`\x1B[1m${group}\x1B[0m`);
    const width = Math.max(...flags.map((f) => f.option.length)) + 2;
    for (const f of flags)
      console.log(`  ${f.option.padEnd(width)}${f.help}`);
    console.log();
  }
  console.log("All of these work on eval, check, sweep, marginal, cliffs, and compare.");
});
program2.command("lookup").description("find the dollar amounts and citations behind a question, e.g. `opentax lookup standard deduction`").argument("<query...>", "plain-English search terms").option("--as-of <date>", "law in force on this ISO date (default: today)").option("--expect <dollars>", "fact-check a claimed amount: exits 0 verified, 1 refuted, 3 unknown").option("--filing-status <status>", "single | mfj | mfs | hoh | qss (narrows --expect to one status)").option("--json", "machine-readable output").action((queryWords, flags) => {
  process.exitCode = runLookup(queryWords, {
    asOf: flags.asOf,
    json: flags.json,
    expect: flags.expect,
    filingStatus: flags.filingStatus
  });
});
program2.command("search").description('full-text search over the encoded law, e.g. `opentax search kiddie tax` \u2014 zero hits means "outside the corpus"').argument("<query...>", "plain-English search terms").option("--as-of <date>", "law in force on this ISO date (default: today)").option("--limit <n>", "max results (default 8)").option("--json", "machine-readable output").action((queryWords, flags) => {
  process.exitCode = runSearch(queryWords, { asOf: flags.asOf, limit: flags.limit, json: flags.json });
});
program2.command("signup").description("get OpenTax updates by email (new features and other things worth knowing)").argument("<email>", "your email address").option("--json", "machine-readable output").action(async (email, flags) => {
  process.exitCode = await runSignup(email, { json: flags.json });
});
program2.command("verify").description("re-execute a proof artifact and confirm or refute it").argument("<proof>", "proof artifact JSON file").option("--json", "machine-readable output").action((proofPath, flags) => {
  process.exitCode = runVerify(proofPath, { json: flags.json });
});
program2.command("explain").description("show a rule: citation, effective window, parameters, dependencies").argument("<ruleId>", "rule id, e.g. us.federal.standard_deduction").option("--as-of <date>", "only the version valid on this date").option("--json", "machine-readable output").action((ruleId, flags) => {
  process.exitCode = runExplain(ruleId, { asOf: flags.asOf, json: flags.json });
});
function solverCommand(name, description) {
  const cmd = program2.command(name).description(description);
  cmd.option("--facts <file>", "JSON facts file (inline flags below override it)");
  registerFactFlags(cmd);
  cmd.option("--vary <factId>", "fact to vary", "wages").option("--as-of <date>", "evaluate rules as of this ISO date (default: today)").option("--target <ruleId>", "rule to derive (default: net tax)").option("--json", "machine-readable output");
  return cmd;
}
solverCommand("sweep", "evaluate the target across a range of one input").requiredOption("--from <dollars>", "range start").requiredOption("--to <dollars>", "range end").option("--step <dollars>", "step size", "1000").option("--csv", "CSV output").action((flags) => {
  process.exitCode = runSweep(flags);
});
solverCommand("marginal", "effective marginal rate at a point").requiredOption("--at <dollars>", "input value to differentiate at").option("--delta <dollars>", "finite-difference increment", "100").action((flags) => {
  process.exitCode = runMarginal(flags);
});
solverCommand("cliffs", "find exact dollars where one more cent of input costs more than a cent (marginal > 100%)").requiredOption("--from <dollars>", "range start").requiredOption("--to <dollars>", "range end").option("--step <dollars>", "coarse scan step", "1000").action((flags) => {
  process.exitCode = runCliffs(flags);
});
solverCommand("invert", "smallest input where the target first reaches a goal (e.g. wages that produce a given tax)").requiredOption("--goal <dollars>", "target value to reach").requiredOption("--lo <dollars>", "search range start").requiredOption("--hi <dollars>", "search range end").action((flags) => {
  process.exitCode = runInvert(flags);
});
solverCommand("compare", "compare the answer across an enum fact's values").action((flags) => {
  process.exitCode = runCompare({ ...flags, vary: flags.vary === "wages" ? "filingStatus" : flags.vary });
});
var corpusCmd = program2.command("corpus").description("inspect the installed rule corpus");
corpusCmd.command("hash").description("print the corpus Merkle root").option("--json", "machine-readable output").action((flags) => {
  process.exitCode = runCorpusHash({ json: flags.json });
});
corpusCmd.command("export").description("full corpus as JSON, for independent verifiers (see kernel/)").action(() => {
  process.exitCode = runCorpusExport();
});
corpusCmd.command("list").description("list rules with validity windows and citations").option("--as-of <date>", "only rules valid on this date").option("--json", "machine-readable output").action((flags) => {
  process.exitCode = runCorpusList({ asOf: flags.asOf, json: flags.json });
});
function runCli(argv) {
  program2.parse(argv);
}

// dist/bin.js
runCli();
