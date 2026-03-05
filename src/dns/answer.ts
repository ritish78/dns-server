import { DNSClass, DNSQuestionType } from "./question";

export interface IDNSAnswer {
  name: string;
  type: DNSQuestionType;
  className: DNSClass;
  ttl: number;
  data: string;
}

class DNSAnswer {
  static encode(answers: IDNSAnswer[]) {
    return Buffer.concat(
      answers.map((answer) => {
        const { name, type, className, ttl, data } = answer;

        const buffer = Buffer.alloc(10);

        const joinedStr = name
          .split(".")
          .map((str) => `${String.fromCharCode(str.length)}${str}`)
          .join("");

        buffer.writeInt16BE(type);
        buffer.writeInt16BE(className, 2);
        buffer.writeInt16BE(ttl, 4);
        buffer.writeInt16BE(data.length, 8);

        return Buffer.concat([
          Buffer.from(joinedStr + "\0", "binary"),
          buffer,
          Buffer.from(data + "\0", "binary"),
        ]);
      }),
    );
  }
}

export default DNSAnswer;
