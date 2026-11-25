// Exercises Profile's date input and its selected-date label.
// Covers calendar dates before and at the Unix epoch without starting a browser.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import React, { Children, isValidElement, type ReactNode } from "react";

mock.module("react", {
  defaultExport: React,
  namedExports: {
    ...React,
    useRef: (initialValue: unknown) => ({ current: initialValue }),
  },
});

const dateOfBirthModule = import("./DateOfBirth");

type DateInputProps = {
  children?: ReactNode;
  "data-cy"?: string;
  value?: string;
  onChange?: (event: { target: { value: string; validity: { rangeUnderflow: boolean } } }) => void;
};

function findDateInput(children: ReactNode): DateInputProps | undefined {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<DateInputProps>(child)) continue;
    if (child.props["data-cy"] === "dob-input") return child.props;
    const input = findDateInput(child.props.children);
    if (input) return input;
  }
}

for (const [date, stamp] of [["1967-12-27", -63590400000], ["1970-01-01", 0]] as const) {
  test(`accepts and displays ${date}`, async () => {
    const { default: DateOfBirth } = await dateOfBirthModule;
    const setDob = mock.fn();
    const input = findDateInput(DateOfBirth({ dob: null, setDob }));
    assert.ok(input?.onChange);
    input.onChange({ target: { value: date, validity: { rangeUnderflow: false } } });
    assert.deepEqual(setDob.mock.calls.map(({ arguments: args }) => args), [[stamp]]);

    const savedInput = findDateInput(DateOfBirth({ dob: stamp, setDob }));
    assert.equal(savedInput?.value, date);
  });
}
