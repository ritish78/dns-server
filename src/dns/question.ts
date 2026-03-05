export enum DNSQuestionType {
  A = 1,
  NS = 2,
  MD = 3,
  MF = 4,
  CNAME = 5,
  SOA = 6,
}

export enum DNSClass {
  IN = 1,
  CS = 2,
  CH = 3,
  HS = 4,
}

export interface IDNSQuestion {
  name: string;
  type: DNSQuestionType;
  dnsClass: DNSClass;
}

class DNSQuestion {
  static encode(questions: IDNSQuestion[]) {
    return Buffer.concat(
      questions.map((question) => {
        const { name, type, dnsClass } = question;

        const joinedStr = name
          .split(".")
          .map((str) => `${String.fromCharCode(str.length)}${str}`)
          .join("");

        const typeAndClass = Buffer.alloc(4);

        typeAndClass.writeInt16BE(type);
        typeAndClass.writeInt16BE(dnsClass, 2);

        return Buffer.concat([Buffer.from(joinedStr + "\0", "binary"), typeAndClass]);
      }),
    );
  }

  static decode(buffer: Buffer, offset: number): { questions: IDNSQuestion[]; offset: number } {
    let name = [];
    let currentOffset = offset;

    while (true) {
      const labelLength = buffer.readUInt8(currentOffset);
      currentOffset++;

      if (labelLength === 0) break;

      const label = buffer.subarray(currentOffset, currentOffset + labelLength).toString("ascii");
      name.push(label);

      currentOffset += labelLength;
    }

    const fullName = name.join(".");
    const type = buffer.readInt16BE(currentOffset);
    const dnsClass = buffer.readInt16BE(currentOffset + 2);

    return { questions: [{ name: fullName, type, dnsClass }], offset: currentOffset + 4 };
  }
}

export default DNSQuestion;
