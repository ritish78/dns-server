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
    let { name, offset: currentOffset } = parseName(buffer, offset);

    const type = buffer.readInt16BE(currentOffset);
    const dnsClass = buffer.readInt16BE(currentOffset + 2);

    return { questions: [{ name, type, dnsClass }], offset: currentOffset + 4 };
  }
}
const parseName = (buffer: Buffer, offset: number): { name: string; offset: number } => {
  let currentOffset = offset;
  let labels: string[] = [];
  let jumped = false;
  let finalOffset = offset;

  while (true) {
    const labelLength = buffer.readUInt8(currentOffset);
    currentOffset++;

    if ((labelLength & 0xc0) === 0xc0) {
      const pointerOffset = ((labelLength & 0x3f) << 8) | buffer.readUInt8(currentOffset);

      if (!jumped) {
        finalOffset = currentOffset + 1; //Resuming after the pointer
      }
      currentOffset = pointerOffset;
      jumped = true;
    } else if (labelLength === 0) {
      if (!jumped) {
        finalOffset = currentOffset;
      }

      break;
    } else {
      const label = buffer.subarray(currentOffset, currentOffset + labelLength).toString("ascii");
      labels.push(label);
      currentOffset += labelLength;
    }
  }

  return { name: labels.join("."), offset: finalOffset };
};

export default DNSQuestion;
